'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { channels, identity, zevqora } from '@/content/site';

type Line = { kind: 'in' | 'out' | 'ok' | 'err'; text: string };

const ROOMS: Record<string, string> = {
  home: '/', work: '/work', story: '/story', proof: '/proof', vault: '/proof', lab: '/lab',
  experience: '/experience', security: '/security', contact: '/contact',
};

type SignalLike = { setMode: (m: 'solid' | 'wire' | 'ascii') => void };

const HELP = `commands
  ls                 list rooms
  cd <room>          go there (work, story, proof, lab, experience, security, contact)
  whoami             the short version
  social             where to find me
  go <channel>       open one (github, linkedin, instagram, x, facebook)
  email              copy my email
  zevqora            the company
  signal <mode>      solid | wire | ascii  (on pages with the sculpture)
  bug                say hi to BUG
  motto              the rule
  history · clear · exit`;

/** Hidden terminal. Opens with ` (backquote) or ⌘/Ctrl+K. Also listens for the `nero:terminal` event. */
export function Terminal() {
  const router = useRouter();
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: 'after hours terminal — type `help`. nothing here can break the site. probably.' }]);
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const [runner, setRunner] = useState(false);

  const open = useCallback(() => {
    if (!dlg.current || dlg.current.open) return;
    dlg.current.showModal();
    requestAnimationFrame(() => input.current?.focus());
  }, []);

  useEffect(() => {
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let k = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === '`' && !typing(e.target)) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        open();
        return;
      }
      if (typing(e.target)) return;
      k = e.key === konami[k] || e.key.toLowerCase() === konami[k] ? k + 1 : e.key === konami[0] ? 1 : 0;
      if (k === konami.length) {
        k = 0;
        setRunner(true);
      }
    };
    const onEvt = () => open();
    window.addEventListener('keydown', onKey);
    window.addEventListener('nero:terminal', onEvt);
    // a note for the curious
    console.log('%cnero.%c  hey, you opened devtools. press ` for the terminal.', 'font:700 20px system-ui;color:#F1EEE7', 'color:#FF6949');
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('nero:terminal', onEvt);
    };
  }, [open]);

  useEffect(() => {
    out.current?.scrollTo({ top: out.current.scrollHeight });
  }, [lines]);

  useEffect(() => {
    if (!runner) return;
    const t = setTimeout(() => setRunner(false), 5200);
    return () => clearTimeout(t);
  }, [runner]);

  const run = (raw: string) => {
    const cmd = raw.trim();
    const add: Line[] = [{ kind: 'in', text: cmd }];
    const say = (text: string, kind: Line['kind'] = 'out') => add.push({ kind, text });
    const [c, ...args] = cmd.split(/\s+/);
    switch ((c || '').toLowerCase()) {
      case '':
        break;
      case 'help':
      case '?':
        say(HELP);
        break;
      case 'ls':
        say(Object.keys(ROOMS).filter((r) => r !== 'vault').map((r) => r + '/').join('  '));
        break;
      case 'cd':
      case 'open': {
        const room = (args[0] || 'home').replace(/[/.~]/g, '').toLowerCase() || 'home';
        if (ROOMS[room]) {
          say(`→ ${ROOMS[room]}`, 'ok');
          setTimeout(() => {
            dlg.current?.close();
            router.push(ROOMS[room]);
          }, 260);
        } else say(`cd: no such room: ${args[0]}`, 'err');
        break;
      }
      case 'whoami':
        say(`${identity.fullName} — "${identity.name}", aka ${identity.aliases.join(' / ')}. ${identity.location}.\n${identity.focus.join(' · ').toLowerCase()}.\n${identity.role.toLowerCase()} of ${zevqora.name}: ${zevqora.tagline.toLowerCase()}`);
        break;
      case 'social':
      case 'links':
        say(channels.map((ch) => `${ch.id.padEnd(10)} ${ch.handle.padEnd(28)} ${ch.href}`).join('\n') + `\n${'email'.padEnd(10)} ${identity.email}\n\ntry \`go github\` or \`email\`.`);
        break;
      case 'go': {
        const ch = channels.find((x) => x.id === (args[0] || '').toLowerCase().replace(/^twitter$/, 'x'));
        if (!ch) say(`usage: go ${channels.map((x) => x.id).join('|')}`, 'err');
        else {
          window.open(ch.href, '_blank', 'noopener,noreferrer');
          say(`↗ ${ch.label} · ${ch.handle}`, 'ok');
        }
        break;
      }
      case 'email':
      case 'mail':
        navigator.clipboard?.writeText(identity.email).then(
          () => setLines((l) => [...l, { kind: 'ok', text: 'copied. BUG approves.' }]),
          () => setLines((l) => [...l, { kind: 'err', text: 'clipboard said no — copy it by hand.' }]),
        );
        say(identity.email);
        break;
      case 'zevqora':
        say(`${zevqora.name} — ${zevqora.tagline}\n${identity.role.toLowerCase()}.\n${zevqora.channels.map((ch) => `${ch.label.toLowerCase().padEnd(10)} ${ch.href}`).join('\n')}`);
        break;
      case 'motto':
        say('Build. Break. Repeat.', 'ok');
        break;
      case 'bug':
        say("BUG wags. BUG has found 0 bugs today, which is suspicious.");
        break;
      case 'signal':
      case 'ascii': {
        const mode = (c === 'ascii' ? 'ascii' : args[0]) as 'solid' | 'wire' | 'ascii';
        const s = (window as unknown as { __signal?: SignalLike }).__signal;
        if (!['solid', 'wire', 'ascii'].includes(mode)) say('usage: signal solid|wire|ascii', 'err');
        else if (!s) say('no live sculpture on this page. try `cd home`.', 'err');
        else {
          s.setMode(mode);
          say(`signal → ${mode}`, 'ok');
        }
        break;
      }
      case 'sudo':
        say('nice try. this incident will be reported to BUG.', 'err');
        break;
      case 'rm':
        say('BUG ate that command. good boy.', 'err');
        break;
      case 'date':
        say(new Date().toString());
        break;
      case 'history':
        say(hist.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`).join('\n') || '(empty)');
        break;
      case 'clear':
        setLines([]);
        if (cmd) setHist((h) => [...h, cmd]);
        return;
      case 'exit':
      case 'quit':
        dlg.current?.close();
        break;
      case 'hello':
      case 'hi':
        say('hey. build something weird today.');
        break;
      default:
        say(`${c}: command not found. try \`help\`.`, 'err');
    }
    setLines((l) => [...l, ...add]);
    if (cmd) setHist((h) => [...h, cmd]);
    setHi(-1);
  };

  return (
    <>
      <dialog ref={dlg} className="term" aria-label="Terminal" onClick={(e) => e.target === dlg.current && dlg.current?.close()}>
        <div className="term__bar mono">
          <span>~/after-hours</span>
          <button type="button" onClick={() => dlg.current?.close()}>
            esc
          </button>
        </div>
        <div className="term__out" ref={out} aria-live="polite">
          {lines.map((l, i) => (
            <div key={i} className={l.kind}>
              {l.text}
            </div>
          ))}
        </div>
        <form
          className="term__form"
          onSubmit={(e) => {
            e.preventDefault();
            const v = input.current?.value ?? '';
            if (input.current) input.current.value = '';
            run(v);
          }}
        >
          <label htmlFor="term-in">nero@after-hours:~$</label>
          <input
            id="term-in"
            ref={input}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' && hist.length) {
                e.preventDefault();
                const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1);
                setHi(n);
                e.currentTarget.value = hist[n];
              } else if (e.key === 'ArrowDown' && hi >= 0) {
                e.preventDefault();
                const n = hi + 1;
                setHi(n >= hist.length ? -1 : n);
                e.currentTarget.value = n >= hist.length ? '' : hist[n];
              }
            }}
          />
        </form>
      </dialog>
      {runner && (
        <div className="bug-run" role="status" aria-live="polite">
          <span className="sr-only">Konami code accepted. BUG says hi.</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/bug-sticker-found.svg" alt="" width="96" height="96" />
        </div>
      )}
    </>
  );
}
