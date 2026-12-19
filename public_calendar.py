"""Read the signed-out public calendar. No tokens, cookies or redirects."""
import datetime as dt
from html.parser import HTMLParser
import re
import subprocess
import threading
import time

class Calendar(HTMLParser):
    def __init__(self):
        super().__init__()
        self.dates={}
        self.counts={}
        self.heading=''
        self.target=None

    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='td' and 'data-date' in a and 'ContributionCalendar-day' in a.get('class',''):
            if a['id'] in self.dates: raise ValueError
            self.dates[a['id']]=a['data-date']
        if tag=='tool-tip' and a.get('for') in self.dates:
            key=a['for']
            if key in self.counts: raise ValueError
            self.target=key
        if tag=='h2' and a.get('id')=='js-contribution-activity-description':
            self.target='heading'

    def handle_data(self,text):
        if self.target=='heading':self.heading+=text
        elif self.target:self.counts[self.target]=self.counts.get(self.target,'')+text

    def handle_endtag(self,tag):
        if tag in ('h2','tool-tip'):self.target=None

    def days(self):
        days=[]
        for key,date in self.dates.items():
            match=re.match(r'(No|[0-9,]+) contributions? on ',self.counts.get(key,'').strip())
            if not match:raise ValueError
            days.append([date,0 if match[1]=='No' else int(match[1].replace(',',''))])
        days.sort()
        if not 365<=len(days)<=373:raise ValueError
        first=dt.date.fromisoformat(days[0][0])
        if any(d!=(first+dt.timedelta(days=i)).isoformat() for i,(d,n) in enumerate(days)):raise ValueError
        total=re.search(r'([0-9,]+)\s+contributions?\s+in the last year',self.heading)
        if not total or sum(n for _,n in days)!=int(total[1].replace(',','')):raise ValueError
        return days

from collections import deque
from math import ceil

class RateLimited(Exception):
    def __init__(self, seconds):
        self.seconds=seconds

cache={}
lock=threading.Lock()
requests=deque()
cooldown=0

def reserve(now):
    while requests and requests[0]<=now-60:
        requests.popleft()
    until=max(cooldown, requests[0]+60 if len(requests)>=10 else 0)
    if now<until:raise RateLimited(ceil(until-now))
    requests.append(now)

gate=threading.BoundedSemaphore(2)

def lookup(login):
    if len(login)>39 or not re.fullmatch('[a-zA-Z0-9]+(-[a-zA-Z0-9]+)*',login):raise ValueError
    global cooldown
    key=login.lower()
    with lock:
        now=time.monotonic()
        if key in cache and cache[key][0]>now:
            return {'login':login,'days':cache[key][1]}
        if not gate.acquire(False):raise BlockingIOError
    try:
        with lock:
            reserve(time.monotonic())
        result=subprocess.run(['curl','-q','-sS','--max-time','16','--max-filesize','2500000',
            '-H','Accept-Language: en-US','-w','\n%{http_code}',
            'https://github.com/users/'+key+'/contributions'],capture_output=True,timeout=20,check=True)
        html,code=result.stdout.rsplit(b'\n',1)
        if code==b'404':raise LookupError
        if code==b'429':
            with lock:cooldown=time.monotonic()+60
            raise RateLimited(60)
        if code!=b'200':raise RuntimeError
        parser=Calendar()
        parser.feed(html.decode())
        days=parser.days()
        with lock:
            if len(cache)>=64 and key not in cache:cache.pop(next(iter(cache)),None)
            cache[key]=(time.monotonic()+300,days)
        return {'login':login,'days':days}
    finally:gate.release()
