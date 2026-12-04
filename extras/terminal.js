/**
 * Interactive KO-DOS Terminal (cmd.exe)
 * -------------------------------------------------------------------------
 * Supports real command execution, Tab autocompletion, Up/Down history,
 * clickable quick commands for touch/mobile, and live OS control
 * (opening windows, changing themes/language/sound, printing neofetch).
 */

import { PROFILE, RESUME_DATA } from '../config/profile-config.js';
import { getLang, pick, setLang } from './i18n.js';
import { isSoundEnabled, playSound, setSoundEnabled } from './sound.js';
import { getResumePlainText } from './resume.js';

const COMMANDS = [
  'help', 'whoami', 'neofetch', 'sysinfo', 'dir', 'ls', 'cat', 'open',
  'ping', 'diagnose', 'theme', 'lang', 'sound', 'date', 'uptime',
  'sudo', 'hire', 'clear', 'cls', 'exit',
];

const OPEN_ALIASES = {
  welcome: 'welcome',
  kagan: 'welcome',
  'kagan.exe': 'welcome',
  about: 'about',
  'about.txt': 'about',
  expertise: 'expertise',
  work: 'work',
  approach: 'approach',
  'approach.log': 'approach',
  fixit: 'fixit',
  'fixit.exe': 'fixit',
  mail: 'contact',
  contact: 'contact',
  resume: 'resume',
  cv: 'resume',
  'resume.pdf': 'resume',
  sysinfo: 'sysinfo',
  'sysinfo.cpl': 'sysinfo',
  arcade: 'arcade',
  'arcade.exe': 'arcade',
  printer: 'printer',
  'print.exe': 'printer',
  notepad: 'scratch',
  'notepad.exe': 'scratch',
  dialup: 'dialup',
  'dialup.exe': 'dialup',
  iconmaker: 'iconmaker',
  recycle: 'recycle',
};

const QUICK_CHIPS = ['help', 'neofetch', 'whoami', 'diagnose', 'open fixit', 'sudo hire'];

export function initTerminal({ root, openWindow, closeWindow, setWallpaper, setAmber, setSafeMode }) {
  if (!root) return;
  const startedAt = Date.now();
  const history = [];
  let histIdx = -1;

  root.innerHTML = `
    <div class="cmd-shell">
      <div class="cmd-chips" role="group" aria-label="Quick commands"></div>
      <div class="cmd-output" role="log" aria-live="polite"></div>
      <form class="cmd-form" autocomplete="off">
        <label class="cmd-prompt" for="cmd-input">C:\\KAGAN&gt;</label>
        <input id="cmd-input" class="cmd-input" type="text" spellcheck="false" autocapitalize="none" autocomplete="off" aria-label="Command input">
      </form>
    </div>`;

  const chipsWrap = root.querySelector('.cmd-chips');
  const output = root.querySelector('.cmd-output');
  const form = root.querySelector('.cmd-form');
  const input = root.querySelector('#cmd-input');

  function writeLine(text = '', cls = '') {
    const pre = document.createElement('pre');
    pre.className = 'cmd-line' + (cls ? ` ${cls}` : '');
    pre.textContent = text;
    output.append(pre);
    output.scrollTop = output.scrollHeight;
  }

  function writeBanner() {
    const lang = getLang();
    writeLine('KO/OS Command Prompt [Version 1.4.2026]', 'cmd-bright');
    writeLine(
      lang === 'tr'
        ? '(c) Kağan Öztürk · BT Operasyonları Sürümü. Komutlar için "help" yazın.'
        : '(c) Kagan Ozturk · IT Operations Edition. Type "help" for available commands.',
      'cmd-dim'
    );
    writeLine('');
  }

  function formatUptime() {
    const sec = Math.max(1, Math.floor((Date.now() - startedAt) / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  }

  function runCommand(raw) {
    const line = raw.trim();
    if (!line) return;

    history.push(line);
    histIdx = history.length;
    writeLine(`C:\\KAGAN> ${line}`, 'cmd-echo');
    playSound('key');

    const parts = line.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);
    const arg0 = (args[0] || '').toLowerCase();
    const lang = getLang();

    switch (cmd) {
      case 'help':
      case '?':
        writeLine(lang === 'tr' ? 'Kullanılabilir komutlar:' : 'Available commands:', 'cmd-bright');
        writeLine('  whoami           Profile & focus areas');
        writeLine('  neofetch         KO/OS ASCII system overview');
        writeLine('  dir / ls         List desktop files & apps');
        writeLine('  cat <file>       Read about.txt | approach.log | resume.txt');
        writeLine('  open <app>       Launch app (fixit, work, resume, sysinfo, mail, safe)');
        writeLine('  ping <host>      Simulated network check (e.g. ping istanbul)');
        writeLine('  diagnose         Run quick IT Ops health check');
        writeLine('  theme <name>     teal | slate | plum | amber | color');
        writeLine('  lang <en|tr>     Switch interface language');
        writeLine('  sound <on|off>   Toggle retro sound effects');
        writeLine('  date / uptime    Istanbul time & session uptime');
        writeLine('  sudo hire        High-privilege hiring sequence');
        writeLine('  clear / exit     Clear console or close cmd.exe');
        break;

      case 'whoami':
        writeLine(`${pick(PROFILE.displayName, lang)} — ${pick(PROFILE.role, lang)}`, 'cmd-bright');
        writeLine(`Location : ${pick(PROFILE.location, lang)}`);
        writeLine(`Status   : ${pick(PROFILE.availability, lang)}`);
        writeLine(`Email    : ${PROFILE.email}`);
        writeLine(`Focus    : ChromeOS Fleet · Google Admin · Entra ID · Active Directory · VDI`);
        break;

      case 'neofetch':
      case 'sysinfo': {
        const art = [
          '  +---------------+   kagan@kaganozturk.com',
          '  |  KO/OS  v1.4  |   ---------------------',
          `  |  [OK] OPS     |   Role:      ${pick(PROFILE.shortRole, lang)}`,
          `  |  [OK] IAM     |   Location:  ${pick(PROFILE.location, lang)}`,
          `  |  [OK] CLOUD   |   Uptime:    ${formatUptime()}`,
          `  |  [OK] NET     |   Shell:     KO-DOS / cmd.exe`,
          `  +---------------+   Stack:     ChromeOS, Entra ID, AD, VDI`,
          `     \\_________/      Lang:      ${lang.toUpperCase()}  |  Audio: ${isSoundEnabled() ? 'ON' : 'OFF'}`,
        ];
        writeLine(art.join('\n'), 'cmd-bright');
        break;
      }

      case 'dir':
      case 'ls':
        writeLine(' Volume in drive C is KO_OS_OPS');
        writeLine(' Directory of C:\\KAGAN');
        writeLine('');
        writeLine('  kagan.exe        about.txt        resume.pdf');
        writeLine('  C:\\Expertise     C:\\Work          approach.log');
        writeLine('  fixit.exe        sysinfo.cpl      cmd.exe');
        writeLine('  Mail             arcade.exe       print.exe');
        writeLine('  notepad.exe      dialup.exe       iconmaker.exe');
        break;

      case 'cat':
      case 'type':
        if (!arg0) {
          writeLine('Usage: cat about.txt | cat approach.log | cat resume.txt', 'cmd-dim');
        } else if (arg0 === 'about.txt' || arg0 === 'about') {
          writeLine(pick(RESUME_DATA.summary, lang));
        } else if (arg0 === 'approach.log' || arg0 === 'approach') {
          writeLine('1> Understand the impact — user, symptoms, what changed.');
          writeLine('2> Investigate methodically — clear tests, evidence, repeatable steps.');
          writeLine('3> Communicate clearly — keep stakeholders informed, leave clean notes.');
        } else if (arg0 === 'resume.txt' || arg0 === 'resume.pdf' || arg0 === 'cv') {
          writeLine(getResumePlainText(lang));
        } else {
          writeLine(`File not found: ${args[0]}`, 'cmd-err');
        }
        break;

      case 'open':
      case 'start':
        if (!arg0) {
          writeLine('Usage: open <fixit|work|resume|sysinfo|mail|arcade|safe>', 'cmd-dim');
        } else if (arg0 === 'safe' || arg0 === 'plain') {
          writeLine('Entering Safe Mode (Plain CV)…', 'cmd-ok');
          setSafeMode(true);
        } else if (OPEN_ALIASES[arg0]) {
          writeLine(`Launching ${arg0}…`, 'cmd-ok');
          openWindow(OPEN_ALIASES[arg0]);
        } else {
          writeLine(`Unknown program: ${args[0]}. Try "dir".`, 'cmd-err');
        }
        break;

      case 'ping': {
        const host = args[0] || 'kaganozturk.com';
        writeLine(`Pinging ${host} with 32 bytes of data:`);
        [11, 13, 12, 11].forEach((ms, i) => {
          writeLine(`Reply from ${host}: bytes=32 time=${ms}ms TTL=58 (seq=${i + 1})`, 'cmd-ok');
        });
        writeLine('Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)', 'cmd-dim');
        break;
      }

      case 'diagnose':
      case 'health':
        writeLine('Running KO/OS L2 Infrastructure Health Check…', 'cmd-bright');
        writeLine('[OK] IDENTITY  — Entra ID & AD sync nominal · Conditional Access active', 'cmd-ok');
        writeLine('[OK] ENDPOINTS — ChromeOS fleet policies verified · pilot OU clean', 'cmd-ok');
        writeLine('[OK] CLOUD     — VDI workspace gateway responsive · 0 stalled pools', 'cmd-ok');
        writeLine('[OK] NETWORKS  — Split-tunnel DNS & VPN gateways healthy', 'cmd-ok');
        writeLine('Tip: run "open fixit" to troubleshoot 3 interactive L2 tickets.', 'cmd-dim');
        break;

      case 'theme':
        if (['teal', 'slate', 'plum'].includes(arg0)) {
          setWallpaper(arg0);
          writeLine(`Wallpaper switched to "${arg0}".`, 'cmd-ok');
        } else if (arg0 === 'amber') {
          setAmber(true);
          writeLine('CRT phosphor set to Amber.', 'cmd-ok');
        } else if (arg0 === 'color') {
          setAmber(false);
          writeLine('CRT phosphor set to Color.', 'cmd-ok');
        } else {
          writeLine('Usage: theme <teal|slate|plum|amber|color>', 'cmd-dim');
        }
        break;

      case 'lang':
        if (arg0 === 'tr' || arg0 === 'en') {
          setLang(arg0);
          writeLine(arg0 === 'tr' ? 'Arayüz dili Türkçe (TR) olarak ayarlandı.' : 'Interface language switched to English (EN).', 'cmd-ok');
        } else {
          writeLine('Usage: lang <en|tr>', 'cmd-dim');
        }
        break;

      case 'sound':
      case 'audio':
        if (arg0 === 'on') {
          setSoundEnabled(true);
          writeLine('Retro audio synthesizer: ON', 'cmd-ok');
        } else if (arg0 === 'off') {
          setSoundEnabled(false);
          writeLine('Retro audio synthesizer: OFF', 'cmd-dim');
        } else {
          writeLine(`Sound is currently ${isSoundEnabled() ? 'ON' : 'OFF'}. Usage: sound <on|off>`, 'cmd-dim');
        }
        break;

      case 'date':
      case 'time': {
        const now = new Intl.DateTimeFormat('en-GB', {
          dateStyle: 'medium',
          timeStyle: 'medium',
          timeZone: 'Europe/Istanbul',
        }).format(new Date());
        writeLine(`Istanbul local time: ${now}`);
        break;
      }

      case 'uptime':
        writeLine(`KO/OS session uptime: ${formatUptime()} · Status: 100% operational`, 'cmd-ok');
        break;

      case 'sudo':
        if (arg0 === 'hire' || args.join(' ').toLowerCase().includes('hire')) {
          playSound('success');
          writeLine('[sudo] privilege verified: hiring_manager', 'cmd-ok');
          writeLine('Opening resume.pdf and Mail composer…', 'cmd-bright');
          writeLine(`Direct contact: ${PROFILE.email} | ${PROFILE.links.linkedin}`, 'cmd-dim');
          openWindow('resume');
          openWindow('contact');
        } else if (args.join(' ').includes('rm -rf')) {
          playSound('error');
          writeLine('Access denied: Zero-Trust policy blocked destructive operation :)', 'cmd-err');
        } else {
          writeLine('Try: sudo hire', 'cmd-dim');
        }
        break;

      case 'hire':
        playSound('success');
        writeLine('Great choice! Launching resume.pdf…', 'cmd-ok');
        openWindow('resume');
        break;

      case 'clear':
      case 'cls':
        output.replaceChildren();
        writeBanner();
        break;

      case 'exit':
      case 'quit':
        closeWindow('cmd');
        break;

      default:
        playSound('error');
        writeLine(`'${cmd}' is not recognized as an internal command. Type "help".`, 'cmd-err');
    }
    writeLine('');
  }

  for (const label of QUICK_CHIPS) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cmd-chip';
    chip.textContent = label;
    chip.addEventListener('click', () => {
      runCommand(label);
      input.focus();
    });
    chipsWrap.append(chip);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value;
    input.value = '';
    runCommand(value);
  });

  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowUp') {
      if (!history.length) return;
      event.preventDefault();
      histIdx = Math.max(0, histIdx - 1);
      input.value = history[histIdx] || '';
    } else if (event.key === 'ArrowDown') {
      if (!history.length) return;
      event.preventDefault();
      histIdx = Math.min(history.length, histIdx + 1);
      input.value = history[histIdx] || '';
    } else if (event.key === 'Tab') {
      const val = input.value.trim().toLowerCase();
      if (!val || val.includes(' ')) return;
      const match = COMMANDS.find(c => c.startsWith(val));
      if (match) {
        event.preventDefault();
        input.value = match + (['cat', 'open', 'ping', 'theme', 'lang', 'sound'].includes(match) ? ' ' : '');
      }
    }
  });

  root.addEventListener('click', event => {
    if (!event.target.closest('button')) input.focus();
  });

  writeBanner();
}
