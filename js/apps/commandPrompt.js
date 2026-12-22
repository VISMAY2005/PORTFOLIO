/* commandPrompt.js — cmd.exe simulation wired to the virtual filesystem */
(function () {
    'use strict';
    const HELP = [['CD', 'Displays the name of or changes the current directory.'], ['CLS', 'Clears the screen.'], ['COPY', 'Copies one file to another location.'], ['DATE', 'Displays the date.'], ['DEL', 'Deletes one or more files.'], ['DIR', 'Displays a list of files and subdirectories in a directory.'], ['ECHO', 'Displays messages.'], ['HELP', 'Provides Help information for Windows commands.'], ['IPCONFIG', 'Displays network configuration.'], ['MKDIR', 'Creates a directory.'], ['MOVE', 'Moves a file to another location.'], ['RMDIR', 'Removes a directory.'], ['START', 'Starts a program, folder or web address.'], ['SYSTEMINFO', 'Displays machine specific properties.'], ['TIME', 'Displays the system time.'], ['TREE', 'Graphically displays the folder structure of a drive or path.'], ['TYPE', 'Displays the contents of a text file.'], ['VER', 'Displays the Windows version.']];
    const START_MAP = { notepad: 'notepad', calc: 'calc', calculator: 'calc', explorer: 'explorer', cmd: 'cmd', taskmgr: 'taskmgr', chrome: 'chrome', iexplore: 'ie', mspaint: 'paint', paint: 'paint', wordpad: 'wordpad', about: 'about', projects: 'projects', resume: 'resume', snake: 'snake', mycomputer: 'mycomputer', control: 'control', wmplayer: 'media', msn: 'messenger' };
    function mount(root, ctx) {
        let cwd = XPFS.USER_HOME.replace(/\\Vismay$/, '') + '\\Vismay', hist = [], hp = 0;
        root.innerHTML = '<div class="cmd"><div class="co"></div><div class="cl"><span class="cp"></span><input class="ci" spellcheck="false" autocomplete="off"></div></div>';
        const box = root.querySelector('.cmd'), out = root.querySelector('.co'), inp = root.querySelector('.ci'), pr = root.querySelector('.cp');
        const print = (t, cls) => { String(t == null ? '' : t).split('\n').forEach(l => { const d = document.createElement('div'); d.className = 'cln' + (cls ? ' ' + cls : ''); d.textContent = l === '' ? '\u00A0' : l; out.appendChild(d); }); box.scrollTop = box.scrollHeight; };
        const setPrompt = () => { pr.textContent = cwd + '>'; ctx.setTitle(cwd === 'C:' ? 'C:\\WINDOWS\\system32\\cmd.exe' : 'Command Prompt'); };
        const rs = p => XPFS.resolve(cwd, p);
        const pad = (s, n) => String(s).padStart(n, ' ');
        const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        const dstr = t => { const d = new Date(t); const h = d.getHours() % 12 || 12; return String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0') + '/' + d.getFullYear() + '  ' + String(h).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + (d.getHours() >= 12 ? 'PM' : 'AM'); };
        function tree(p, prefix, lines) { const kids = XPFS.list(p).filter(n => n.type === 'dir'); kids.forEach((k, i) => { const last = i === kids.length - 1; lines.push(prefix + (last ? '\u2514\u2500\u2500\u2500' : '\u251C\u2500\u2500\u2500') + k.name); tree(k.path, prefix + (last ? '    ' : '\u2502   '), lines); }); }
        const args = line => (line.match(/"[^"]*"|\S+/g) || []).map(a => a.replace(/^"|"$/g, ''));
        const CMDS = {
            help(a) { if (a[0]) { const h = HELP.find(x => x[0] === a[0].toUpperCase()); return print(h ? h[1] : 'This command is not supported by the help utility.  Try "' + a[0] + ' /?".'); } print('For more information on a specific command, type HELP command-name'); HELP.forEach(h => print(h[0].padEnd(14) + h[1])); },
            cls() { out.innerHTML = ''; },
            ver() { print('\nMicrosoft Windows XP [Version 5.1.2600]\n'); },
            echo(a, raw) { print(raw.replace(/^echo\s?/i, '') || 'ECHO is on.'); },
            date() { const d = new Date(); print('The current date is: ' + d.toLocaleDateString('en-US', { weekday: 'short' }) + ' ' + String(d.getMonth() + 1).padStart(2, '0') + '/' + String(d.getDate()).padStart(2, '0') + '/' + d.getFullYear()); },
            time() { const d = new Date(); print('The current time is: ' + d.toLocaleTimeString('en-GB') + '.' + String(Math.floor(d.getMilliseconds() / 10)).padStart(2, '0')); },
            cd(a) { if (!a.length) return print(cwd); const t = rs(a.join(' ')); if (!XPFS.isDir(t)) return print('The system cannot find the path specified.'); cwd = XPFS.get(t).path; setPrompt(); },
            dir(a) {
                const t = a.length ? rs(a[0]) : cwd; const n = XPFS.get(t); if (!n) return print('File Not Found');
                print(' Volume in drive C has no label.\n Volume Serial Number is 5C1A-9F2E\n\n Directory of ' + n.path + '\n');
                if (n.type === 'file') { print(dstr(n.modified) + pad(fmtN(n.size), 15) + ' ' + n.name); return; }
                let f = 0, d = 0, b = 0; const dt = dstr(Date.now());
                if (/^[a-z]:\\.+/i.test(n.path)) { print(dt + '    <DIR>          .'); print(dt + '    <DIR>          ..'); d += 2; }
                XPFS.list(t).forEach(c => { if (c.type === 'dir') { d++; print(dstr(c.modified) + '    <DIR>          ' + c.name); } else { f++; b += c.size || 0; print(dstr(c.modified) + pad(fmtN(c.size || 0), 15) + ' ' + c.name); } });
                print(pad(f, 16) + ' File(s)' + pad(fmtN(b), 15) + ' bytes\n' + pad(d, 16) + ' Dir(s)  ' + pad(fmtN(Math.max(0, 40 * 1073741824 - XPFS.sizeOf('C:'))), 16) + ' bytes free');
            },
            tree(a) { const t = a.length ? rs(a[0]) : cwd; if (!XPFS.isDir(t)) return print('Invalid path - ' + t); print('Folder PATH listing\nVolume serial number is 5C1A-9F2E\n' + XPFS.get(t).path); const l = []; tree(t, '', l); print(l.join('\n') || 'No subfolders exist'); },
            mkdir(a) { if (!a.length) return print('The syntax of the command is incorrect.'); a.forEach(x => { const p = rs(x); if (XPFS.exists(p)) return print('A subdirectory or file ' + x + ' already exists.'); try { XPFS.mkdir(p); } catch (e) { print(e.message); } }); },
            rmdir(a) { if (!a.length) return print('The syntax of the command is incorrect.'); const rec = a.some(x => x.toLowerCase() === '/s'); a.filter(x => x[0] !== '/').forEach(x => { const p = rs(x), n = XPFS.get(p); if (!n || n.type !== 'dir') return print('The system cannot find the file specified.'); if (XPFS.list(p).length && !rec) return print('The directory is not empty.'); try { XPFS.remove(p, true); } catch (e) { print(e.message); } }); },
            del(a) { if (!a.length) return print('The syntax of the command is incorrect.'); a.filter(x => x[0] !== '/').forEach(x => { const p = rs(x); if (x.includes('*') || x.includes('?')) { const m = XPFS.search(XPFS.dirname(p), XPFS.basename(p)).filter(n => n.type === 'file' && XPFS.key(XPFS.dirname(n.path)) === XPFS.key(XPFS.dirname(p))); if (!m.length) return print('Could Not Find ' + p); m.forEach(n => { try { XPFS.remove(n.path, true); } catch (e) { print(e.message); } }); return; } const n = XPFS.get(p); if (!n) return print('Could Not Find ' + p); if (n.type === 'dir') return print(p + '\\*, Are you sure (Y/N)? (use RMDIR for folders)'); try { XPFS.remove(p, true); } catch (e) { print(e.message); } }); },
            copy(a) { if (a.length < 2) return print('The syntax of the command is incorrect.'); const s = rs(a[0]); if (!XPFS.exists(s) || XPFS.isDir(s)) return print('The system cannot find the file specified.'); let d = rs(a[1]); try { if (XPFS.isDir(d)) XPFS.copy(s, d); else { const n = XPFS.get(s); if (n.dataUrl) XPFS.writeFile(d, '', { dataUrl: n.dataUrl, mime: n.mime }); else XPFS.writeFile(d, n.content != null ? n.content : '', { mime: n.mime }); } print('        1 file(s) copied.'); } catch (e) { print(e.message); } },
            move(a) { if (a.length < 2) return print('The syntax of the command is incorrect.'); const s = rs(a[0]); if (!XPFS.exists(s)) return print('The system cannot find the file specified.'); let d = rs(a[1]); try { if (XPFS.isDir(d)) XPFS.move(s, d); else { XPFS.move(s, XPFS.dirname(d)); const moved = XPFS.join(XPFS.dirname(d), XPFS.basename(s)); if (XPFS.basename(d) !== XPFS.basename(s)) XPFS.rename(moved, XPFS.basename(d)); } print('        1 file(s) moved.'); } catch (e) { print(e.message); } },
            type(a) { if (!a.length) return print('The syntax of the command is incorrect.'); const p = rs(a.join(' ')), n = XPFS.get(p); if (!n || n.type !== 'file') return print('The system cannot find the file specified.'); if (n.content == null) return print('(binary file)'); print(n.content.replace(/\r\n/g, '\n')); },
            ipconfig() { print('\nWindows IP Configuration\n\nEthernet adapter Local Area Connection:\n\n        Connection-specific DNS Suffix  . : vismay.xp\n        IP Address. . . . . . . . . . . . : 192.168.1.101\n        Subnet Mask . . . . . . . . . . . : 255.255.255.0\n        Default Gateway . . . . . . . . . : 192.168.1.1\n'); },
            systeminfo() { print('Host Name:                 VISMAY-XP\nOS Name:                   Microsoft Windows XP Professional\nOS Version:                5.1.2600 Service Pack 3 Build 2600\nOS Manufacturer:           Microsoft Corporation\nRegistered Owner:          Vismay\nSystem Type:               X86-based PC\nProcessor(s):              1 Processor(s) Installed.\nTotal Physical Memory:     1,024 MB\nSystem Boot Time:          ' + new Date(performance.timeOrigin).toLocaleString() + '\nNote: this is a simulated system.'); },
            start(a) { if (!a.length) return print('The syntax of the command is incorrect.'); const t = a.join(' '); if (/^https?:\/\//i.test(t)) { window.open(t, '_blank', 'noopener'); return; } const k = t.toLowerCase().replace(/\.exe$/, ''); if (START_MAP[k] && XPApps.defs[START_MAP[k]]) { XPApps.open(START_MAP[k]); return; } const p = rs(t); if (XPFS.exists(p)) return XPOpen.open(p); print('The system cannot find the file ' + t + '.'); },
            exit() { ctx.close(); }, title(a) { ctx.setTitle(a.join(' ')); }, hostname() { print('VISMAY-XP'); }, whoami() { print('vismay-xp\\vismay'); }
        };
        function run(line) {
            print(cwd + '>' + line, 'echoed'); line = line.trim(); if (!line) return;
            hist.push(line); hp = hist.length;
            if (/^[a-z]:$/i.test(line)) { if (line.toUpperCase() === 'C:') return; return print('The system cannot find the drive specified.'); }
            const a = args(line), name = a.shift().toLowerCase().replace(/\.exe$/, '');
            if (/^cd\\|^cd\.\./i.test(line)) { return CMDS.cd([line.slice(2)]); }
            const fn = CMDS[name]; if (fn) { try { fn(a, line); } catch (e) { print(e.message); } print(''); return; }
            if (START_MAP[name] && XPApps.defs[START_MAP[name]]) { XPApps.open(START_MAP[name]); return; }
            print("'" + name + "' is not recognized as an internal or external command,\noperable program or batch file.\n");
        }
        inp.addEventListener('keydown', e => {
            if (e.key === 'Enter') { const v = inp.value; inp.value = ''; run(v); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); if (hp > 0) inp.value = hist[--hp]; }
            else if (e.key === 'ArrowDown') { e.preventDefault(); inp.value = hp < hist.length - 1 ? hist[++hp] : (hp = hist.length, ''); }
            else if (e.key === 'Tab') { e.preventDefault(); const w = inp.value.split(' '), last = w.pop().toLowerCase(); if (!last) return; const m = XPFS.list(cwd).find(n => n.name.toLowerCase().startsWith(last)); if (m) inp.value = (w.concat(m.name.includes(' ') ? '"' + m.name + '"' : m.name)).join(' '); }
        });
        box.addEventListener('mouseup', () => { if (!getSelection().toString()) inp.focus(); });
        XPFS.init().then(() => { print('Microsoft Windows XP [Version 5.1.2600]\n(C) Copyright 1985-2001 Microsoft Corp.\n'); setPrompt(); inp.focus(); });
    }
    XPApps.register('cmd', { title: 'Command Prompt', icon: 'command-prompt', width: 660, height: 400, menu: 'Accessories', mount });
})();
