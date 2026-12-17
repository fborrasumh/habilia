import asyncio,sys,json,zipfile,re
sys.path.insert(0,'tests')
from forja_test import Harness
ok=bad=0
def ck(n,c,x=''):
    global ok,bad
    if c: ok+=1
    else: bad+=1; print('✗',n,str(x)[:300])
modo={'v':'elige'}
async def reply(prov,system,user,info):
    if 'Decides qué herramienta' in system:
        p=user.split('PETICIÓN:')[1]
        return ('j',{'eleccion':'herramienta_fantasma' if 'octubre' in p else 'buscar' if 'estudios' in p else 'ninguna'})
    if 'Mejoras nombres' in system: return ('j',{'cambios':[{'actual':'buscar','nombre':'con espacios','descripcion':'x'},{'actual':'no_existe','nombre':'a_b','descripcion':'y'},{'actual':'buscar_docs','nombre':'archivo_buscar','descripcion':'Úsala cuando pregunten qué acordamos en la reunión de octubre.'}]})
    return ('j',{'name':'mi-habilidad','description':'Hace algo; úsala cuando toque.','body':'1. Espera 45 minutos'})
async def main():
    async with Harness('index.html',reply) as h:
        p=h.page
        ck('trad',await h.faltan_traducciones()==[],await h.faltan_traducciones())
        for l in 'es','en','pt':
            await h.idioma(l); await p.evaluate('go(0)'); await p.click('#btnEjemplo'); await p.wait_for_timeout(200)
            ck(l+' avisos v1',await p.locator('#listaHerr .ha-lint li').count()>=8)
            ck(l+' solape v1',await p.evaluate("lintHerr(S.herr[1],S.herr).some(x=>x.k==='d.solape')"))
            await p.evaluate('go(3)'); ck(l+' 3 fallos',await p.locator('.ha-res .no').count()==3)
            await p.evaluate('go(4)')
            if l=='es': await h.shot('/tmp/h4.png')
            for _ in range(4): await p.click('[data-ok="0"]')
            ck(l+' v2 sin avisos',await p.evaluate("S.herr.every(x=>!lintHerr({...x,params:'',resp:''},S.herr).length) && !lintSkill(S.sk).length"),await p.evaluate("JSON.stringify([S.herr.map(x=>lintHerr({...x,params:'',resp:''},S.herr)),lintSkill(S.sk)])"))
            await p.evaluate('go(3)'); await p.click('#btnProbar'); await p.wait_for_timeout(200)
            ck(l+' v2 5/5 2/3',await p.evaluate("JSON.stringify(S.vers.at(-1).g)")=='{"ajuste":[5,5],"reserva":[2,3]}')
            if l=='en': await h.shot('/tmp/h3en.png')
        await h.idioma('es'); await p.evaluate('go(0)'); await h.shot('/tmp/h0.png'); await p.click('#btnEjemplo'); await h.shot('/tmp/h1.png'); await p.evaluate('go(2)'); await h.shot('/tmp/h2.png')
        # descargas
        await p.evaluate('go(4)')
        await h.descarga('#btnZip','/tmp/s.zip'); z=zipfile.ZipFile('/tmp/s.zip'); ck('zip',z.namelist()==['informes/SKILL.md','informes/referencias/plantilla.md'],z.namelist()); ck('front',z.read('informes/SKILL.md').decode().startswith('---\nname: informes\ndescription: "'))
        await h.descarga('#btnJson','/tmp/t.json'); j=json.load(open('/tmp/t.json')); ck('json',j[0]['input_schema']['properties'].keys()=={'q','data'},j)
        h.sin_cdn=True; await h.descarga('#btnWord','/tmp/w.docx'); import docx; ck('word',len(docx.Document('/tmp/w.docx').tables)==2)
        # IA simulada (editar invalida el ejemplo)
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test')")
        await p.evaluate("S.esEjemplo=false;go(3)"); await p.click('#btnProbar'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp('S.vers.length===2')
        ck('inventada',await p.evaluate("S.vers.at(-1).res.c2")=='inventada')
        ck('no filtra reserva/esperado','Debería' not in h.seen[-1]['user'] and 'c8' not in h.seen[-1]['user'])
        await p.evaluate('go(4)'); await p.click('#btnMejora'); await h.esp("S.props.length===1")
        ck('reserva no enviada','protocolo de recogida' not in h.seen[-1]['user'],h.seen[-1]['user'])
        ck('copia caso avisada',await p.locator('#props .aviso').count()==1)
        await p.evaluate('go(2)'); await p.fill('#proc','Escribe a ana@umh.es '+'palabra '*30); await p.click('#btnProc'); await h.esp("S.sk.name==='mi-habilidad'")
        ck('correo enmascarado','ana@umh.es' not in h.seen[-1]['user']); ck('cifra nueva','45' in await p.inner_text('#toast'))
        # import
        await p.evaluate('go(1)'); await p.set_input_files('#inJson','/tmp/t.json'); await h.esp('S.herr.length===6'); await p.wait_for_timeout(500); ck('repetido',await p.evaluate("lintHerr(S.herr[5],S.herr).some(x=>x.k==='n.repetido')"))
        await p.reload(); await p.wait_for_timeout(600); ck('persiste',await p.evaluate('S.herr.length')==6)
        for l in 'es','en','pt':
            await h.idioma(l)
            for i in range(5): ck(f'movil {l}{i}',not await h.desborde_movil(f'go({i})'))
        await p.set_viewport_size({'width':390,'height':844}); await p.evaluate('go(1)'); await h.shot('/tmp/hm.png',False); await p.evaluate('go(3)'); await h.shot('/tmp/hm3.png',False)
        await h.csp_bloquea(); ck('errores',h.errors==[],h.errors)
    print(ok,'ok',bad,'mal')
asyncio.run(main())
