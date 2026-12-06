const fs = require('node:fs');
const source = 'build-newsletter.cjs';
let build = fs.readFileSync(source, 'utf8');
build = build.replace('Monthly stories. Confirm by email. Unsubscribe any time.', 'Monthly stories. One signup. Unsubscribe any time.');
build = build.replace('Open the full newspaper ↗', 'View this issue in your browser ↗');
build = build.replace('padding:15px 22px;text-decoration:none;font-size:14px;font-weight:bold', 'padding:10px 14px;text-decoration:underline;font-size:12px;font-weight:normal');
build = build.replace('<p style="font-size:13px;line-height:1.8">Until the next little idea,<br><strong>Doodle Kabra</strong></p>', '<table role="presentation" style="width:100%;border-collapse:collapse"><tr><td style="font-size:13px;line-height:1.8">Until the next little idea,<br><strong>Doodle Kabra</strong></td><td style="width:85px;text-align:right"><img src="${origin}/assets/mascot.webp" alt="Doodle Kabra mascot with a pencil" width="70" style="display:inline-block;width:70px;height:auto;border:0"></td></tr></table>');
fs.writeFileSync(source, build);
require('./build-newsletter.cjs');
let email = fs.readFileSync('newsletter/issue-00-email.html', 'utf8');
const content = email.slice(email.indexOf('<table'),email.lastIndexOf('</table>')+8);
fs.writeFileSync('newsletter/issue-00-kit-block.html', content);
for (const filename of ['index.html','about.html','work.html','dispatch.html']) {
  const p='dist/'+filename;
  fs.writeFileSync(p,fs.readFileSync(p,'utf8').replaceAll('newsletter.js?v=dispatch-20','newsletter.js?v=dispatch-single-21'));
}
console.log('Updated single opt-in copy and full newspaper HTML.');
