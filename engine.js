const MIN = 60000;
const t = e => Date.parse(e.ts);
const groupBy = (list, key) => list.reduce((m,e) => (e[key] && (m[e[key]] ||= []).push(e), m), {});
// First set of events inside the window that reaches the threshold.
function burst(list, windowMs, need, distinct) {
  for (let i=0;i<list.length;i++) {
    const w = list.slice(i).filter(e => t(e) - t(list[i]) <= windowMs);
    const n = distinct ? new Set(w.map(e => e[distinct])).size : w.length;
    if (n >= need) return w;
  }
}
function decode(cmd='') {
  const m = cmd.match(/\s-(?:e|enc|encodedcommand)\s+([A-Za-z0-9+/=]+)/i);
  if (!m) return '';
  try { return atob(m[1]).replace(/\0/g,''); } catch { return ''; }
}
function detect(events) {
  const ev = [...events].sort((a,b) => t(a)-t(b)), alerts = [];
  const add = (title, level, mitre, evidence, benign, action) =>
    alerts.push({ id: title+'|'+evidence[0].ts+'|'+evidence[0].host, title, level, mitre, evidence, benign, action });

  for (const list of Object.values(groupBy(ev,'srcIp'))) {
    const fails = list.filter(e => e.action==='logon_failure');
    for (const ok of list.filter(e => e.action==='logon_success')) {
      const prior = fails.filter(f => f.host===ok.host && t(ok)>=t(f) && t(ok)-t(f)<=5*MIN);
      if (prior.length>=8) { add('Brute force followed by successful logon','high','T1110',[...prior,ok],
        'Script with an old saved password','Block the IP, reset the account, end its sessions'); break; }
    }
    const spray = burst(fails, 5*MIN, 5, 'user');
    if (spray) add('Password spraying','high','T1110.003',spray,'Shared NAT or misconfigured proxy','Block the IP and check for any success');
    const scan = burst(list.filter(e => e.action==='connection'), MIN, 10, 'dstPort');
    if (scan) add('Port scan','medium','T1046',scan,'Approved vulnerability scanner','Verify the scanner allowlist, then block');
  }
  for (const e of ev) {
    if (/(powershell|pwsh)\.exe$/i.test(e.process||'') && (decode(e.commandLine) || /FromBase64String/i.test(e.commandLine)))
      add('Encoded PowerShell','high','T1059.001',[e],'Management tooling that encodes scripts','Isolate the host and review the parent process');
    if (e.action==='file_write' && /^\/(etc\/cron|var\/spool\/cron|etc\/systemd\/system)/.test(e.path||'') && !/\/(dpkg|apt|rpm|dnf)$/.test(e.process||''))
      add('Cron or systemd persistence','medium',/cron/.test(e.path)?'T1053.003':'T1543.002',[e],'Planned change by an administrator','Check the change ticket, preserve and disable the file');
    if (e.eventId===4720) add('New user account created','medium','T1136',[e],'Normal onboarding','Confirm with HR or IT, disable if unknown');
    if (e.eventId===4732 && e.group==='Administrators') add('Account added to Administrators','high','T1098',[e],'Approved access request','Remove membership until approved');
  }
  return alerts.sort((a,b) => (a.level==='high'?0:1)-(b.level==='high'?0:1));
}
