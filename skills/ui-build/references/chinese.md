# Chinese pages

Read this for any page in Chinese (zh-CN unless the brief says otherwise), and for pages for older visitors or pages opened inside WeChat.

## Setting the text

- `<html lang="zh-CN">`. The base stylesheet then sets taller line heights (1.75 body, about 0.2 more than Latin text), turns off letter-spacing and uses the look's Chinese faces [DSYS-010].
- Body at least 16 px; 18 px or more for older readers. Lines of 30–40 characters (`--measure-cjk`, 34 rem).
- No letter-spacing on Chinese text, no all-caps tricks, no italics: Chinese has no italic. Emphasise with a heavier weight or the accent colour, sparingly [DSYS-011].
- Full-width punctuation in Chinese sentences （，。：“”）, and half-width punctuation inside English or numbers. One space is not needed between Chinese and Latin text when the fonts handle it; never type two.
- Numbers, times and prices as people write them: 下午 2:00–4:00, 300 元, 周二至周日; dates as 12 月 5 日（周六）.
- Headings short and specific, without a closing full stop. One form of address on the whole page: 您 for older or formal audiences, 你 for young and casual ones; never both.

## Faces

- The looks set Noto Serif SC (思源宋体) or Noto Sans SC (思源黑体) with system fallbacks. For an audience in mainland China, Google's font servers are unreliable: self-host subset files, or rely on the fallbacks (PingFang SC, Microsoft YaHei; Songti SC, SimSun), and never let text wait for a font [FCRAFT-005].
- A calligraphic or hand-written face (霞鹜文楷 LXGW WenKai, OFL) only for a short heading or a quotation, never for body text or controls.

## For older visitors (适老化)

China's ageing-friendly guidance asks for the following; apply it to any page whose audience includes people over about 60 [DSYS-004].

- Text at least 18 px for the main content; controls 56–60 px tall with generous space between them. `uie look <id> --care`, or `data-care` on `<html>`, sets this from the base.
- High contrast, and no small print: every label, hint, caption and note people must read is set at the body size and in the body colour; only legal lines may be smaller (`--care` does this for `.hint` and `small`, your own labels must follow).
- Plain, flat layout: one column on phones, the main action at the top and repeated at the end, no carousels, no auto-playing anything, no countdowns that pressure.
- No ads, pop-ups or "inducement" buttons; a close button, when there is one, sits at the top left, top right or bottom centre and is at least 44 px.
- Phone numbers as tap-to-call links with the number written out large; addresses written out in full, with landmarks ("地铁 2 号线 A 口出来往东 200 米").
- Words over icons: an icon always has a visible label.

## Inside WeChat

When the brief says people open the page from WeChat (a shared link, a QR code, an official account menu) [DSYS-005]:

- Keep the top-right corner clear: WeChat draws its own menu capsule there, so put nothing important under it.
- Design for a 375–414 px width first; WeChat's in-app browser has no address bar to rely on, so each page needs its own visible back or home link.
- Bottom tab bars: 2–5 tabs, one tab bar per view.
- Downloads and app links often do not open inside WeChat: say "在浏览器中打开" with a short instruction when a step needs the system browser.
- Payment, login and sharing through WeChat need the owner's own accounts and setup; never imitate WeChat's interface or logo.

## Facts that are often missing

Chinese small-business briefs often leave out the address, the phone number, the WeChat ID, opening hours on holidays (节假日), how to pay and the shop's full name. Show each as a visible placeholder (`<span class="placeholder">电话：待店主提供</span>`) and list them in your reply. A site hosted in mainland China needs an ICP 备案 number in the footer: leave a marked placeholder for it rather than inventing one.
