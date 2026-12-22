/* print.js — XPPrint: records print jobs (shown in Printers and Faxes) and prints a real test page through the browser's print dialog. */
(function () {
    'use strict';
    const KEY = 'vxp.printjobs';
    const jobs = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
    function log(name) { const j = jobs(); j.unshift({ name: String(name || 'Document'), t: Date.now() }); try { localStorage.setItem(KEY, JSON.stringify(j.slice(0, 30))); } catch (e) { } if (window.XPSound) XPSound.play('print'); }
    function testPage() {
        log('Test Page');
        const w = window.open('', '_blank'); if (!w) { XPDialog.alert('Your browser blocked the print window. Allow pop-ups for this site and try again.', 'Print Test Page', 'warning'); return; }
        const n = new Date().toLocaleString();
        w.document.write('<html><head><title>Test Page</title></head><body style="font:14px Tahoma,Arial,sans-serif;margin:40px"><h1 style="color:#215dc6">Congratulations!</h1><p>If you can read this, your printer is installed correctly.</p><table border="1" cellpadding="6" style="border-collapse:collapse"><tr><td>Computer name</td><td>VISMAY-XP (simulated)</td></tr><tr><td>Printer</td><td>Print to PDF / system print dialog</td></tr><tr><td>Date</td><td>' + n + '</td></tr></table><p style="margin-top:30px;color:#666">Vismay XP 2.0</p></body></html>');
        w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 400);
    }
    window.XPPrint = { log, testPage, jobs };
})();
