// Match the release namespaces used by weltbau.html, load.html and radio-studio.html.
export function audioScope(search=''){
 const release=new URLSearchParams(search).get('release');
 return release==='gesamtwerk'?'gesamtwerk':release==='christmas'?'christmas':'preview-ow3';
}
export function audioDbNames(search=''){
 const scope=audioScope(search);
 return {radio:'gtanja.radio.local.v1:'+scope,theme:'gtanja-theme-'+scope};
}
