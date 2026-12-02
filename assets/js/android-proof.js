// The installed WebView and the phone's browser have separate storage.
// Carry the submitted mathematics in the fragment and recheck it in the player.
const transferParam = '?fromAndroid=';
export function browserProofUrl(stage, n, unit, rows) {
  const url = new URL('../../../bagrut/school-proof.html', import.meta.url);
  const path = '#/hs/geometry/' + stage + '/' + n + (unit ? '/' + unit : '');
  url.hash = path + transferParam + encodeURIComponent(JSON.stringify(rows.map(r => ({
    text:r.text, reason:r.reason, refs:r.refs || [], cons:r.cons,
  }))));
  return url.href;
}

function readRows(encoded, reasons) {
  const rows = JSON.parse(decodeURIComponent(encoded));
  if (!Array.isArray(rows) || !rows.length) throw Error('Invalid proof');
  return rows.map(r => {
    if (typeof r?.text !== 'string' || (r.reason != null && (typeof r.reason !== 'string' || !Object.hasOwn(reasons,r.reason))) ||
        !Array.isArray(r.refs) || !r.refs.every(Number.isSafeInteger)) throw Error('Invalid row');
    const row = {text:r.text,reason:r.reason,refs:r.refs};
    if (r.cons) {
      const {kind,args,news} = r.cons;
      if (kind !== r.reason || !kind?.startsWith('cons_') ||
          ![args,news].every(a=>Array.isArray(a) && a.every(p=>typeof p==='string' && /^[A-Z]$/.test(p)))) throw Error('Invalid construction');
      row.cons = {kind,args,news};
    }
    return row;
  });
}

export function receivePhoneProof(reasons) {
  const [path,encoded] = location.hash.split(transferParam);
  if (encoded === undefined || !/^#\/hs\/geometry\/L\d{2}\/\d+(?:\/[345])?$/.test(path)) return;
  try {
    const rows = readRows(encoded,reasons);
    const key = 'lg.phoneProof.' + crypto.randomUUID();
    sessionStorage.setItem(key,JSON.stringify({rows}));
    history.replaceState({phoneProof:key,path},'',path);
  } catch {
    history.replaceState({phoneProofError:true,path},'',path);
  }
}
