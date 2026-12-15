#!/usr/bin/env python3
"""Servidor local de Pokémon Champions App + importador M-D de hasta 100 equipos."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs, urljoin, urlencode
from html.parser import HTMLParser
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import json, threading, urllib.request, urllib.error, re, time, html, os, shutil

QUEUE=[]
LOCK=threading.Lock()
APP_DIR = Path(__file__).resolve().parent
CACHE_DIR = APP_DIR / 'data'
CACHE_FILE = CACHE_DIR / 'metavgc-md-imported.json'
SHOWDOWN_FILE = CACHE_DIR / 'showdown-records.json'
SHOWDOWN_LOCK = threading.Lock()

SHOWDOWN_BACKUP = CACHE_DIR / 'showdown-records.json.bak'

def _load_showdown_records():
    if not SHOWDOWN_FILE.exists():
        return []
    try:
        data=json.loads(SHOWDOWN_FILE.read_text(encoding='utf-8'))
    except Exception as exc:
        # Never silently turn a damaged archive into an empty one.
        raise RuntimeError('El archivo de combates no se puede leer. Se conserva intacto para evitar perder datos.') from exc
    if not isinstance(data,list):
        raise RuntimeError('El archivo de combates tiene un formato inesperado y no se modificará.')
    return data

def _save_showdown_records(records):
    CACHE_DIR.mkdir(parents=True,exist_ok=True)
    payload=json.dumps(records,ensure_ascii=False,indent=2)
    temp=SHOWDOWN_FILE.with_suffix('.json.tmp')
    if SHOWDOWN_FILE.exists():
        shutil.copy2(SHOWDOWN_FILE,SHOWDOWN_BACKUP)
    temp.write_text(payload,encoding='utf-8')
    os.replace(temp,SHOWDOWN_FILE)

META_LIST_URL = 'https://metavgc.com/es/equipos/reglamento-md'
META_HOSTS = ('https://metavgc.com', 'https://www.metavgc.com')
IMPORT_LOCK = threading.Lock()
IMPORT_STATE = {
    'running': False, 'done': False, 'phase': 'sin iniciar', 'target': 100,
    'found': 0, 'processed': 0, 'imported': 0, 'skipped': 0,
    'message': 'Pulsa «Intentar importar 100 equipos» para consultar los equipos M-D.',
    'error': '', 'started': None, 'finished': None
}

class PageParser(HTMLParser):
    """Extrae enlaces y una secuencia de texto/alt respetando el orden del HTML."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links=[]
        self.events=[]
        self._anchor=None
        self._heading=None
        self.headings=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag.lower()=='a':
            self._anchor={'href':a.get('href',''), 'text':[]}
        if tag.lower()=='img':
            alt=(a.get('alt') or '').strip()
            if alt:
                self.events.append(('img', html.unescape(alt)))
        if tag.lower() in ('h1','h2','h3','h4'):
            self._heading={'tag':tag.lower(),'text':[]}
    def handle_data(self, data):
        s=' '.join((data or '').split())
        if not s: return
        self.events.append(('text', s))
        if self._anchor is not None: self._anchor['text'].append(s)
        if self._heading is not None: self._heading['text'].append(s)
    def handle_endtag(self, tag):
        if tag.lower()=='a' and self._anchor is not None:
            self.links.append((self._anchor['href'], ' '.join(self._anchor['text']).strip()))
            self._anchor=None
        if tag.lower() in ('h1','h2','h3','h4') and self._heading is not None:
            self.headings.append(' '.join(self._heading['text']).strip())
            self._heading=None


def _http_get(url, timeout=16):
    req=urllib.request.Request(url, headers={
        'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36 PokemonChampionsApp/57',
        'Accept':'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language':'es-ES,es;q=0.9,en;q=0.8',
        'Referer':'https://metavgc.com/'
    })
    with urllib.request.urlopen(req, timeout=timeout) as response:
        data=response.read(12_000_000)
        return data.decode(response.headers.get_content_charset() or 'utf-8', errors='replace')


def _team_urls_from_html(content, base_url):
    urls=[]
    parser=PageParser()
    try: parser.feed(content)
    except Exception: pass
    for href, label in parser.links:
        if not href: continue
        full=urljoin(base_url, html.unescape(href))
        path=urlparse(full).path
        if '/equipos/lot-' in path or '/teams/lot-' in path:
            urls.append((full, label))
    # Fallback for links contained in Next.js/RSC payloads rather than anchors.
    raw=content.replace('\\u0026','&').replace('\\/','/')
    patterns=[r'https?://(?:www\.)?metavgc\.com/(?:es/)?(?:equipos|teams)/lot-[A-Za-z0-9_-]+',
              r'/(?:es/)?(?:equipos|teams)/lot-[A-Za-z0-9_-]+']
    for pat in patterns:
        for hit in re.findall(pat, raw, flags=re.I):
            urls.append((urljoin(base_url, hit), ''))
    seen=set(); result=[]
    for url,label in urls:
        key=url.split('#')[0].split('?')[0].rstrip('/')
        if key not in seen:
            seen.add(key); result.append((key,label))
    return result


def _sitemap_team_urls():
    found=[]
    roots=['https://metavgc.com/sitemap.xml','https://metavgc.com/sitemap_index.xml']
    visited=set()
    for root in roots:
        try: xml=_http_get(root, timeout=10)
        except Exception: continue
        locs=re.findall(r'<loc>\s*(.*?)\s*</loc>', xml, flags=re.I|re.S)
        for loc in locs:
            loc=html.unescape(loc.strip())
            if 'sitemap' in loc.lower() and loc not in visited and len(visited)<6:
                visited.add(loc)
                try:
                    child=_http_get(loc, timeout=10)
                    locs2=re.findall(r'<loc>\s*(.*?)\s*</loc>', child, flags=re.I|re.S)
                    for u in locs2:
                        if '/equipos/lot-' in u or '/teams/lot-' in u:
                            found.append((html.unescape(u.strip()),''))
                except Exception: pass
            elif '/equipos/lot-' in loc or '/teams/lot-' in loc:
                found.append((loc,''))
        if found: break
    return found


def _collect_listing_urls(target):
    # Sitemap first: it may expose all team-detail URLs in one request.
    urls=_sitemap_team_urls()
    if len(urls)>=target: return urls[:target]
    seen={u.split('?')[0].rstrip('/') for u,_ in urls}
    # Otherwise page through the public M-D catalogue (10 rows per page).
    try:
        first=_http_get(META_LIST_URL)
        for u,lbl in _team_urls_from_html(first, META_LIST_URL):
            k=u.split('?')[0].rstrip('/')
            if k not in seen: urls.append((u,lbl)); seen.add(k)
    except Exception as exc:
        if not urls: raise RuntimeError(f'No se pudo abrir el catálogo M-D: {exc}')
    if len(urls)>=target: return urls[:target]

    page_pattern=None
    # The site may use page=, pagina=, p= or offset=. Detect which one advances.
    patterns=[('page','page'),('pagina','pagina'),('p','p'),('offset','offset')]
    for page in range(2, 12):
        advanced=False
        for key,kind in patterns:
            if kind=='offset':
                query={'limit':10,'offset':(page-1)*10}
            else:
                query={key:page}
            candidate=META_LIST_URL+'?'+urlencode(query)
            try: content=_http_get(candidate, timeout=12)
            except Exception: continue
            new=[]
            for u,lbl in _team_urls_from_html(content,candidate):
                k=u.split('?')[0].rstrip('/')
                if k not in seen: new.append((k,lbl))
            if new:
                page_pattern=(key,kind); advanced=True
                for item in new:
                    if item[0] not in seen:
                        urls.append(item); seen.add(item[0])
                break
        if len(urls)>=target: break
        if not advanced:
            break
        # Continue with the pagination form that actually returned new entries.
        if page_pattern:
            key,kind=page_pattern
            for next_page in range(page+1, 12):
                if len(urls)>=target: break
                query={'limit':10,'offset':(next_page-1)*10} if kind=='offset' else {key:next_page}
                candidate=META_LIST_URL+'?'+urlencode(query)
                try: content=_http_get(candidate, timeout=12)
                except Exception: break
                new=[]
                for u,lbl in _team_urls_from_html(content,candidate):
                    k=u.split('?')[0].rstrip('/')
                    if k not in seen: new.append((k,lbl))
                if not new: break
                for item in new:
                    if item[0] not in seen: urls.append(item); seen.add(item[0])
            break
    return urls[:target]


NATURES={n.lower() for n in ('Adamant','Bashful','Bold','Brave','Calm','Careful','Docile','Gentle','Hardy','Hasty','Impish','Jolly','Lax','Lonely','Mild','Modest','Naive','Naughty','Quiet','Quirky','Rash','Relaxed','Sassy','Serious','Timid')}
SPREAD_RE=re.compile(r'\b\d+\s*(?:HP|Atk|Def|SpA|SpD|Spe)\b',re.I)

def _parse_team_page(content, url, link_label=''):
    parser=PageParser(); parser.feed(content)
    title_match=re.search(r'<title[^>]*>(.*?)</title>', content, re.I|re.S)
    title=html.unescape(re.sub(r'<[^>]+>',' ',title_match.group(1))).strip() if title_match else ''
    heading=next((x for x in parser.headings if re.search(r'#\s*\d',x)), '')
    meta=title or heading or link_label
    # Player, placement and event are normally present in MetaVGC's page title.
    placement='Sin puesto publicado'; player='Jugador no identificado'; event='Evento M-D'
    m=re.search(r'#\s*(\d+)(?:st|nd|rd|th|º)\s*[-–]\s*(.+?)\s+en\s+(.+?)(?:\s*\|\s*MetaVGC|\s*\|\s*$|$)',meta,re.I)
    if m:
        placement=m.group(1)+'.º'; player=m.group(2).strip(); event=m.group(3).strip()
    else:
        m=re.search(r'#\s*(\d+[-–]\d+[-–]\d+)\s*[-–]\s*(.+?)\s+en\s+(.+?)(?:\s*\||$)',meta,re.I)
        if m: placement=m.group(1); player=m.group(2).strip(); event=m.group(3).strip()
        elif link_label:
            mm=re.search(r'#\s*(\d+)(?:st|nd|rd|th|º)?\s*[-–]\s*(.+?)\s+en\s+(.+)',link_label,re.I)
            if mm: placement=mm.group(1)+'.º'; player=mm.group(2).strip(); event=mm.group(3).strip()
    # Find unique Pokémon names from the image alt text used in the public team cards.
    names=[]
    item_by_mon={}
    for kind,val in parser.events:
        if kind!='img': continue
        m=re.search(r'\bde\s+(.+?)\s+en el equipo\b',val,re.I)
        if m:
            name=m.group(1).strip()
            if name and name.lower() not in {x.lower() for x in names}: names.append(name)
        mi=re.search(r'(.+?)\s+equipado por\s+(.+?)\s+en el equipo\b',val,re.I)
        if mi:
            item_by_mon[mi.group(2).strip().lower()]=mi.group(1).strip()
            if mi.group(2).strip().lower() not in {x.lower() for x in names}: names.append(mi.group(2).strip())
    mons=[]
    # Extract the data following each Pokémon's first type image until the next Pokémon.
    type_indices=[]
    for i,(kind,val) in enumerate(parser.events):
        if kind=='img' and re.search(r'\bTipo\s+.+?\s+de\s+.+?\s+en el equipo\b',val,re.I):
            mm=re.search(r'\bde\s+(.+?)\s+en el equipo\b',val,re.I)
            if mm:
                pname=mm.group(1).strip()
                if not any(x[1].lower()==pname.lower() for x in type_indices): type_indices.append((i,pname))
    type_indices.sort()
    for j,(start,pname) in enumerate(type_indices):
        end=type_indices[j+1][0] if j+1<len(type_indices) else len(parser.events)
        block=parser.events[start:end]
        texts=[]
        for kind,val in block:
            if kind=='text':
                val=' '.join(val.split()).strip()
                if val and val.lower()!=pname.lower() and val not in texts: texts.append(val)
        nature_idx=next((i for i in range(len(texts)-1,-1,-1) if texts[i].lower() in NATURES),None)
        spread=next((x for x in texts if SPREAD_RE.search(x) and '/' in x),'No publicado')
        ability='No publicado'; nature='No publicado'; moves=[]
        if nature_idx is not None:
            nature=texts[nature_idx]
            if nature_idx>0: ability=texts[nature_idx-1]
            moves=[x for x in texts[max(0,nature_idx-5):nature_idx-1] if x.lower() not in NATURES and not SPREAD_RE.search(x)][-4:]
        elif len(texts)>=4:
            # Keep moves only when four candidates precede a known ability/nature marker.
            moves=texts[:4]
        app_name=re.sub(r'\s+Mega(?:\s+[XYZ])?$','',pname,flags=re.I).strip()
        app_name=re.sub(r'\s+\(Mega(?:\s+[XYZ])?\)$','',app_name,flags=re.I).strip()
        mons.append({'name':pname,'appName':app_name,'item':item_by_mon.get(pname.lower(),'No publicado'),
                     'ability':ability,'nature':nature,'spread':spread,'moves':moves,'note':''})
    # If headings contain six Pokémon names but image alts are not exposed, retain a cautious names-only roster.
    if len(mons)<6 and len(names)==6:
        existing={m['name'].lower() for m in mons}
        for n in names:
            if n.lower() not in existing:
                app_name=re.sub(r'\s+Mega(?:\s+[XYZ])?$','',n,flags=re.I).strip()
                mons.append({'name':n,'appName':app_name,'item':item_by_mon.get(n.lower(),'No publicado'),
                             'ability':'No publicado','nature':'No publicado','spread':'No publicado','moves':[],'note':'Datos de la ficha no accesibles en el HTML recibido.'})
    if len(mons)!=6:
        return None, f'La ficha no mostró seis Pokémon reconocibles ({len(mons)}).'
    # Avoid claiming a date or event rank when the title doesn't provide it.
    slug=urlparse(url).path.rsplit('/',1)[-1]
    team={'id':'metavgc-'+slug,'player':player,'position':placement,'event':event,'source':'MetaVGC · Reglamento M-D',
          'url':url,'regulation':'M-D','mons':mons}
    return team, ''


def _write_state(**kwargs):
    with IMPORT_LOCK:
        IMPORT_STATE.update(kwargs)


def _run_import(target):
    _write_state(running=True,done=False,phase='Buscando equipos M-D',target=target,found=0,processed=0,imported=0,skipped=0,
                 message='Consultando el catálogo M-D y buscando fichas completas…',error='',started=time.time(),finished=None)
    try:
        links=_collect_listing_urls(target)
        _write_state(found=len(links),phase='Leyendo fichas',message=f'He localizado {len(links)} fichas. Comprobando los equipos y sus seis integrantes…')
        if not links:
            raise RuntimeError('MetaVGC no devolvió enlaces de equipos. Puede bloquear las solicitudes automáticas o haber cambiado su paginación.')
        results=[]; errors=[]; processed=0; skipped=0
        def work(item):
            url,label=item
            try:
                html_text=_http_get(url, timeout=18)
                team,why=_parse_team_page(html_text,url,label)
                return team,why
            except Exception as exc:
                return None,str(exc)
        with ThreadPoolExecutor(max_workers=5) as pool:
            futures=[pool.submit(work,item) for item in links]
            for future in as_completed(futures):
                team,why=future.result(); processed+=1
                if team:
                    results.append(team)
                else:
                    skipped+=1
                    if why and len(errors)<8: errors.append(why)
                _write_state(processed=processed,imported=len(results),skipped=skipped,
                             phase='Leyendo fichas',message=f'Fichas revisadas: {processed}/{len(links)} · equipos válidos: {len(results)}')
        # Merge with previous cache and the eight hand-checked local teams, deduping by player + event.
        previous=[]
        if CACHE_FILE.exists():
            try: previous=json.loads(CACHE_FILE.read_text(encoding='utf-8'))
            except Exception: previous=[]
        by_key={}
        for t in previous:
            by_key[(str(t.get('player','')).lower(),str(t.get('event','')).lower())]=t
        for t in results:
            by_key[(str(t.get('player','')).lower(),str(t.get('event','')).lower())]=t
        merged=list(by_key.values())
        CACHE_DIR.mkdir(parents=True,exist_ok=True)
        CACHE_FILE.write_text(json.dumps(merged,ensure_ascii=False,indent=2),encoding='utf-8')
        if not results:
            msg='No se pudo recuperar ninguna ficha con seis Pokémon. No se ha añadido ningún equipo inventado.'
            if errors: msg+=' Detalle: '+errors[0][:260]
        else:
            msg=f'Importación terminada: {len(results)} equipos completos recuperados. Total guardado en el servidor local: {len(merged)}.'
            if len(results)<target: msg+=f' La fuente solo permitió validar {len(results)} de los {target} solicitados.'
        _write_state(running=False,done=True,phase='Terminada',imported=len(results),skipped=skipped,
                     message=msg,error='; '.join(errors),finished=time.time())
    except Exception as exc:
        _write_state(running=False,done=True,phase='Error',message=str(exc),error=str(exc),finished=time.time())


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin','*')
        self.send_header('Access-Control-Allow-Methods','GET, POST, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers','Content-Type')
        super().end_headers()
    def _json(self, code, payload):
        body=json.dumps(payload,ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers(); self.wfile.write(body)
    def do_OPTIONS(self):
        self.send_response(204); self.end_headers()
    def do_POST(self):
        path=urlparse(self.path).path
        if path == '/api/showdown/records':
            try:
                length=int(self.headers.get('Content-Length','0'))
                if length<=0 or length>1_000_000: raise ValueError('Tamaño no válido')
                item=json.loads(self.rfile.read(length).decode('utf-8'))
                if not isinstance(item,dict): raise ValueError('Registro no válido')
                if item.get('username','').lower() != 'byalbertoxx05': raise ValueError('Usuario Showdown no coincide')
                if item.get('result') not in ('win','loss','tie'): raise ValueError('Resultado no válido')
                if not item.get('id'): raise ValueError('Falta el identificador')
                SHOWDOWN_FILE.parent.mkdir(parents=True,exist_ok=True)
                with SHOWDOWN_LOCK:
                    records=_load_showdown_records()
                    if not any(x.get('id')==item['id'] for x in records):
                        records.insert(0,item)
                        _save_showdown_records(records)
                self._json(200,{'ok':True,'saved':True})
            except Exception as e: self._json(400,{'ok':False,'error':str(e)})
            return
        if path != '/api/import':
            self.send_error(404); return
        try:
            length=int(self.headers.get('Content-Length','0'))
            if length<=0 or length>5_000_000: raise ValueError('Tamaño no válido')
            raw=self.rfile.read(length).decode('utf-8')
            data=json.loads(raw)
            log=data.get('log','')
            if not isinstance(log,str) or '|player|' not in log or ('|win|' not in log and '|tie|' not in log):
                raise ValueError('El registro aún no ha terminado')
            with LOCK:
                sig=data.get('signature')
                if not any(x.get('signature')==sig for x in QUEUE):
                    QUEUE.append({'log':log,'format':data.get('format') or 'Pokémon Showdown','url':data.get('url') or '', 'signature':sig})
            self._json(200,{'ok':True})
        except Exception as e:
            self._json(400,{'ok':False,'error':str(e)})
    def do_PATCH(self):
        path=urlparse(self.path).path
        if path.startswith('/api/showdown/records/'):
            rid=path.rsplit('/',1)[-1]
            try:
                length=int(self.headers.get('Content-Length','0'))
                if length<=0 or length>100_000: raise ValueError('Tamaño no válido')
                payload=json.loads(self.rfile.read(length).decode('utf-8'))
                replay=str(payload.get('replay','')).strip()
                if not replay.startswith('https://replay.pokemonshowdown.com/'):
                    raise ValueError('Enlace de replay no válido')
                SHOWDOWN_FILE.parent.mkdir(parents=True,exist_ok=True)
                with SHOWDOWN_LOCK:
                    records=_load_showdown_records()
                    found=False
                    for item in records:
                        if str(item.get('id'))==rid:
                            item['replay']=replay
                            item['replaySavedAt']=time.strftime('%Y-%m-%dT%H:%M:%S')
                            found=True
                            break
                    if not found: raise ValueError('No se encontró el combate que se quiere actualizar')
                    _save_showdown_records(records)
                self._json(200,{'ok':True,'replay':replay})
            except Exception as e:
                self._json(400,{'ok':False,'error':str(e)})
            return
        self.send_error(404)
    def do_DELETE(self):
        path=urlparse(self.path).path
        if path.startswith('/api/showdown/records/'):
            rid=path.rsplit('/',1)[-1]
            with SHOWDOWN_LOCK:
                records=_load_showdown_records()
                records=[x for x in records if str(x.get('id'))!=rid]
                _save_showdown_records(records)
            self._json(200,{'ok':True}); return
        self.send_error(404)
    def do_GET(self):
        path=urlparse(self.path).path
        query=parse_qs(urlparse(self.path).query)
        if path == '/api/showdown/records':
            try:
                with SHOWDOWN_LOCK:
                    records=_load_showdown_records()
                self._json(200,{'records':records,'count':len(records)})
            except Exception as e:
                self._json(500,{'error':str(e),'records':[]})
            return
        if path == '/api/queue':
            with LOCK:
                items=QUEUE[:]; QUEUE.clear()
            self._json(200,items); return
        if path == '/api/metavgc-md-import/start':
            try: target=max(1,min(100,int(query.get('limit',['100'])[0])))
            except Exception: target=100
            with IMPORT_LOCK:
                if IMPORT_STATE.get('running'):
                    state=dict(IMPORT_STATE)
                else:
                    IMPORT_STATE.update({'running':True,'done':False,'phase':'En cola','target':target,'message':'Preparando importación…','error':''})
                    state=dict(IMPORT_STATE)
                    threading.Thread(target=_run_import,args=(target,),daemon=True).start()
            self._json(202,state); return
        if path == '/api/metavgc-md-import/status':
            with IMPORT_LOCK: state=dict(IMPORT_STATE)
            self._json(200,state); return
        if path == '/api/metavgc-md-imported':
            try:
                data=json.loads(CACHE_FILE.read_text(encoding='utf-8')) if CACHE_FILE.exists() else []
            except Exception: data=[]
            self._json(200,{'teams':data,'count':len(data)}); return
        return super().do_GET()

if __name__=='__main__':
    print('Pokemon Champions local server: http://127.0.0.1:8798')
    print('Importador local MetaVGC M-D: disponible en /api/metavgc-md-import/start')
    ThreadingHTTPServer(('127.0.0.1',8798),Handler).serve_forever()
