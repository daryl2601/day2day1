import type { ToolDef } from './tools';

const FAQ_PRIV = { q: 'Are my files uploaded anywhere?', a: 'No. Everything happens inside your browser on your own device, so your files never reach our servers. There is no upload, no sign-up and no watermark.' };
const FAQ_FREE = { q: 'Is it really free, with no limit?', a: 'Yes. There is no account, no daily limit and no watermark. The only limit is the memory on your device.' };
const m = (h: string, ...p: string[]) => ({ h, p });

const targetTool = (label: string, bytes: string, who: string, tip: string): ToolDef => {
  const slug = `compress-pdf-to-${label.toLowerCase().replace(' ', '')}`;
  return {
    slug, name: `Compress PDF to ${label.replace(' ', '')}`, short: `Shrink a PDF to ${label} or less for an upload limit.`, icon: '📄', group: 'File tools',
    title: `Compress PDF to ${label.replace(' ', '')} Free, No Sign-Up, No Watermark`,
    description: `Make a PDF ${label.replace(' ', '')} or smaller in your browser. It tries a lossless clean-up first, then a stronger mode only if needed. Nothing is uploaded.`,
    intro: [
      `${who} If your PDF is larger than ${label}, the upload fails and you are stuck. This tool shrinks the file until it fits and shows you the size before and after.`,
      `It starts gently. First it rebuilds the file without unused data, which keeps text selectable. Only if that is not enough does it switch to strong mode, which redraws each page as a picture and searches for the best quality that still lands just under ${label}.`,
    ],
    steps: ['Drop your PDF into the box, paste it, or tap to browse.', `Check that the target says ${label}, then tap Compress.`, 'Watch the progress bar. You can cancel at any time.', 'Compare the sizes, open the result to check it looks right, then download it.'],
    tips: [tip, 'Remove pages you do not need first, using the Split PDF tool. Fewer pages means better quality at the same size.', 'Always keep the original. Strong mode is a one way change.', 'If a file will not open, it may be password protected. The tool will ask for the password and keep it only in your browser tab.', 'Scans and phone photos shrink the most. PDFs that are already mostly text rarely need strong mode.'],
    faq: [
      { q: `Will the result be exactly ${label}?`, a: `It aims to land within about five percent below ${label}. Portals usually ask for a maximum, so a file a little under the limit is accepted.` },
      { q: 'Why does strong mode make text unselectable?', a: 'To reach small sizes the tool redraws each page as a picture. The page looks the same on screen, but the text is now part of the picture, so it cannot be copied or searched, and links may be lost.' },
      { q: 'What if it cannot reach the size?', a: 'The tool gives you the smallest result it could make without turning the pages unreadable, and tells you plainly that the target was missed. Split the file or remove pages, then try again.' },
      { q: 'Does it work on password protected PDFs?', a: 'Strong mode can open them if you type the password, which stays in this tab and is never stored or sent. Lossless mode cannot edit locked files.' },
      FAQ_PRIV,
    ],
  };
};
const targetMore = (label: string, why: string) => m(`Getting a PDF down to ${label} without wrecking it`,
  `${why} A PDF is large for one of two reasons: it contains big pictures, or it contains many pages of scans. Text on its own is tiny, so a ten page typed document is usually well under 200 KB. A ten page scan can be 20 MB, because every page is a photograph.`,
  `The tool measures a few sample pages, finds the picture quality and resolution that would land near ${label}, then builds the whole file and checks the real size. If the first build comes out a little too big or too small it corrects itself, up to three times. This is faster and more accurate than guessing.`,
  'Quality is a trade. Lower resolution makes pages softer, and heavier compression adds blocky edges around small print. The search always prefers keeping resolution high and lowering quality a little, and only reduces resolution when it has to. If your document is mostly small print, check the result by zooming in before you upload it.',
  `If the result still does not fit, the honest fix is fewer pages or two files. Many portals accept several attachments, so splitting a long scan into two parts, each under ${label}, usually works better than crushing one file until it is unreadable.`);

export const PDF_SUITE_TOOLS: ToolDef[] = [
  {
    slug: 'compress-pdf', name: 'Compress PDF', short: 'Make a PDF smaller, lossless or to an exact target size.', icon: '🗜️', group: 'File tools',
    title: 'Compress PDF Free Online, No Sign-Up, No Watermark',
    description: 'Compress a PDF in your browser. Choose lossless to keep text selectable, or strong mode to hit a size like 200 KB or 1 MB. Nothing is uploaded.',
    intro: [
      'A PDF can be huge for reasons that have nothing to do with how it looks: leftover data from the program that made it, embedded metadata, or pages that are really photographs. This tool offers two ways to shrink it, and tells you honestly what each one costs.',
      'Lossless mode rebuilds the file without unused objects and metadata. Pages look identical and text stays selectable, but the saving is often modest. Strong mode redraws each page as a picture and searches for the quality that fits a size you choose, such as 200 KB or 1 MB.',
    ],
    steps: ['Drop your PDF into the box, paste it, or tap to browse.', 'Pick Lossless for a safe clean-up, or Strong and choose a target size.', 'Tap Compress and watch the progress. You can cancel at any time.', 'Check the before and after size, open the file to make sure it looks right, then download it.'],
    tips: ['Try Lossless first. If the file is already small enough, you keep selectable text.', 'For job portals and visa forms, pick the exact target they ask for rather than the smallest possible.', 'Scans and photo PDFs shrink a lot in strong mode. Typed documents usually do not need it.', 'Keep your original file. Strong mode cannot be undone.', 'Very large files use a lot of memory. If the tab struggles, close other tabs or try on a computer.'],
    faq: [
      { q: 'What is the difference between lossless and strong?', a: 'Lossless removes unused data and metadata and keeps everything else exactly as it was, including selectable text. Strong turns each page into a picture so it can reach a target size, which makes text unselectable.' },
      { q: 'Why did lossless barely change my file?', a: 'If your PDF is mostly big pictures, there is little unused data to remove. Use strong mode with a target size instead.' },
      { q: 'Will links and form fields survive?', a: 'In lossless mode the pages are copied as they are, but some interactive features such as bookmarks may not carry over. In strong mode links and form fields are lost because pages become pictures.' },
      { q: 'Is there a file size limit?', a: 'There is no limit set by us. Browsers run out of memory on very large files, so the tool warns you above 200 MB.' },
      FAQ_PRIV,
    ],
  },
  targetTool('200 KB', '200', 'Many job portals, exam sites and government forms cap uploads at 200 KB.', 'For a 200 KB limit, a few scanned pages usually fit. Ten photographed pages will need to be split into two files.'),
  targetTool('100 KB', '100', 'Some application forms and school portals allow only 100 KB for a PDF.', 'A 100 KB limit is tight. Keep to one or two pages, or reduce the page count first, then compress.'),
  targetTool('1 MB', '1024', 'Email forms, visa applications and university portals often cap attachments at 1 MB.', 'A 1 MB limit is comfortable for most scans at normal size. Photos of documents shrink more than you expect.'),
  {
    slug: 'split-pdf', name: 'Split PDF', short: 'Split a PDF by page ranges, one page each, or extract pages.', icon: '✂️', group: 'File tools',
    title: 'Split PDF Free Online, No Sign-Up, No Watermark',
    description: 'Split a PDF into separate files by page ranges, every page, or pull out just the pages you need. Runs in your browser. Nothing is uploaded.',
    intro: [
      'Sometimes you only need part of a document: the signed page, the certificates, the first three pages of a long report. This tool pulls those pages out without opening any desktop software and without sending your document anywhere.',
      'Choose ranges to make several files at once, every page to get one file per page, or extract to keep chosen pages together in a single new PDF. When the result is more than one file, they come packed in one ZIP.',
    ],
    steps: ['Drop your PDF into the box, paste it, or tap to browse.', 'Choose by ranges, every page, or extract pages.', 'Type the pages, such as 1-3,5,8-10.', 'Tap the button, then download the PDF or ZIP.'],
    tips: ['Ranges make one file per group, so 1-3,5 gives you two files. Extract keeps all chosen pages in one file.', 'Splitting is a good first step before compressing: a smaller file needs less shrinking.', 'Page numbers are the numbers of the pages in the file, counting from 1, not the numbers printed on the paper.', 'Text stays selectable. Pages are copied, not turned into pictures.', 'Locked PDFs must have their password removed first.'],
    faq: [
      { q: 'What is the difference between ranges and extract?', a: 'Ranges make one new PDF for each group you type, so 1-3,5 makes two files. Extract takes all the pages you type and keeps them together in a single PDF.' },
      { q: 'Will text stay selectable?', a: 'Yes. Pages are copied across, not redrawn, so text, links on the pages and quality are kept.' },
      { q: 'Can I split a password protected PDF?', a: 'Not directly. Open it, enter the password, and save a new copy without a password, then split that.' },
      { q: 'How do I get the files if there are many?', a: 'When the result is more than one file, the tool packs them into one ZIP that you download once.' },
      FAQ_PRIV,
    ],
  },
  {
    slug: 'sign-pdf', name: 'Sign PDF', short: 'Add your signature to a PDF: draw it, type it or upload it.', icon: '✍️', group: 'File tools',
    title: 'Sign PDF Free Online, No Sign-Up, No Watermark',
    description: 'Add a drawn, typed or uploaded signature to a PDF and download it. Place and resize it on any page. Runs in your browser. Nothing is uploaded.',
    intro: [
      'Contracts, forms and letters often need a signature, and printing then scanning a page is slow. This tool lets you draw your signature with a finger or mouse, type your name in a handwriting style, or upload a PNG of your real signature, then place it on the page you choose.',
      'The signature is added as a picture on top of the page and saved into a new PDF. It looks like a signature and is accepted by many forms, but it is a simple signature image, not a certified digital signature. If a process requires a certified or legally verified signature, use the service that process names.',
    ],
    steps: ['Drop the PDF into the box, paste it, or tap to browse.', 'Draw, type or upload your signature, then tap Use this signature.', 'Drag the signature to the right spot, and use the size slider. Arrow keys also move it.', 'Choose this page, every page or chosen pages, then tap Sign PDF and download.'],
    tips: ['Draw on a phone with your finger for the most natural look, and zoom the page if you need a steadier hand.', 'To reuse a signature, sign a white page with a dark pen, photograph it, and upload it as a PNG with a transparent background.', 'Apply to every page if a form needs initials on each page, and place the signature near the bottom corner.', 'Keep the original unsigned file too.', 'Locked PDFs must have their password removed first.'],
    faq: [
      { q: 'Is this a legally binding or certified signature?', a: 'It is a simple signature image placed on the page. Many forms accept that, but it is not a certified digital signature. Check what the person or organisation asking for your signature requires.' },
      { q: 'Is my signature stored anywhere?', a: 'No. It exists only in this browser tab while you work and is gone when you close or reload the page.' },
      { q: 'Can I edit the PDF after signing?', a: 'The signature is flattened into the page as a picture. To change it, start again from your original file.' },
      { q: 'Does it work on a phone?', a: 'Yes. Drawing works with a finger or stylus, and the signature can be dragged into place.' },
      FAQ_PRIV,
    ],
  },
  {
    slug: 'pdf-to-jpg', name: 'PDF to JPG', short: 'Turn PDF pages into JPG pictures at 72, 150 or 300 dpi.', icon: '🖼️', group: 'File tools',
    title: 'PDF to JPG Free Online, No Sign-Up, No Watermark',
    description: 'Convert PDF pages to JPG images at 72, 150 or 300 dpi. Pick the pages you want and get one picture or a ZIP. Runs in your browser.',
    intro: [
      'A picture of a page is easier to share on chat apps, drop into a slide or upload to a site that does not accept PDFs. This tool turns the pages you choose into JPG pictures at the sharpness you pick.',
      'Use 72 dpi for small pictures meant for screens, 150 dpi for most everyday uses, and 300 dpi when you plan to print. One page gives you a single JPG. Several pages come in one ZIP.',
    ],
    steps: ['Drop your PDF into the box, paste it, or tap to browse.', 'Choose 72, 150 or 300 dpi.', 'Leave pages empty for all, or type pages such as 1-3,5.', 'Tap Convert, then download the JPG or ZIP.'],
    tips: ['Higher dpi means sharper pictures but bigger files. 150 is a good starting point.', 'If you only need one page, type its number so the tool skips the rest.', 'Very large pages at 300 dpi are kept under a safe size so your phone does not run out of memory. The tool tells you when it does this.', 'Pictures cannot keep selectable text. If you need the text, keep the PDF.', 'Locked PDFs ask for the password, which stays in this tab only.'],
    faq: [
      { q: 'Which dpi should I choose?', a: 'Use 72 for small screen pictures, 150 for most sharing, and 300 for printing. Higher numbers make larger files.' },
      { q: 'Why is the picture smaller than I expected at 300 dpi?', a: 'Very large pages would need more memory than most devices have, so the tool limits the pixel size and tells you when it did.' },
      { q: 'Does it work on scanned PDFs?', a: 'Yes. Each page is simply drawn and saved as a picture.' },
      { q: 'Does the JPG contain my PDF metadata?', a: 'No. Pictures are created fresh from the page, so author names and other document properties are not copied across.' },
      FAQ_PRIV,
    ],
  },
];

export const PDF_SUITE_MORE: Record<string, { h: string; p: string[] }> = {
  'compress-pdf': m('Which mode should you use?',
    'Think of it as two tools in one. Lossless is a tidy-up. It copies every page into a fresh file, throws away objects nothing refers to, clears the metadata such as author and software name, and packs what remains more tightly. Because pages are copied rather than redrawn, text stays selectable and nothing looks different. The catch is that it cannot shrink pictures, so a PDF full of photographs may barely change.',
    'Strong mode is for when you must hit a number. It draws every page on a canvas and saves it as a JPEG, then picks the best combination of resolution and quality that fits your target. That is how a 14 MB scan becomes a file under 1 MB. The cost is real: text becomes part of the picture, small print softens, and links disappear.',
    'A sensible routine is to run Lossless first. If the file is already under the limit, stop. If not, switch to Strong, choose the exact limit the website gave you, and check the result at full zoom before uploading. If the portal allows several files, splitting a long document is often kinder to quality than one aggressive shrink.',
    'Everything runs on your device. The file is read by your browser, processed in memory and offered back to you as a download. There is nothing to sign up for and nothing is added to the result.'),
  'compress-pdf-to-200kb': targetMore('200 KB', 'A 200 KB limit is common on job portals, exam registration sites and government forms.'),
  'compress-pdf-to-100kb': targetMore('100 KB', 'A 100 KB limit appears on some school, scholarship and ID forms, and it is the hardest of the common limits.'),
  'compress-pdf-to-1mb': targetMore('1 MB', 'A 1 MB limit is standard for email forms, university applications and visa portals.'),
  'split-pdf': m('Pulling the right pages out of a long document',
    'Most split jobs fall into three kinds. You may need to separate a combined file into its parts, such as a CV and a cover letter that were scanned together. You may need only a few pages out of many, such as the signed page of a contract. Or you may need every page as its own file, for example to send each page to a different person.',
    'Typing ranges is quick once you know the pattern. A dash means from one page to another, a comma separates groups, and a single number is one page. So 1-3,5,8-10 means pages one to three, page five, and pages eight to ten. In ranges mode each group becomes its own PDF. In extract mode they are joined into one file in the order of the page numbers.',
    'Because pages are copied rather than redrawn, quality and selectable text are preserved exactly, and the files are usually small. If a part is still too big for a portal, run it through Compress PDF afterwards.'),
  'sign-pdf': m('Making a signature that looks right',
    'A drawn signature looks most natural. On a phone, turn the screen sideways to get more room, draw slowly, and tap Use this signature when you are happy. If the first try looks shaky, clear it and try again, since nothing is saved until you press the button.',
    'A typed signature is neat and consistent. Handwriting styles come from fonts already on your device, so they may look slightly different on a phone and a laptop. Pick the style you like on the device you will sign from.',
    'An uploaded signature gives the most authentic result. Sign a plain white page with a dark pen, photograph it in even light, clean it up so the background is transparent, and save it as a PNG. Upload it once and place it wherever you need.',
    'After placing the signature, use the size slider and drag it onto the signature line. If a form needs a signature on several pages, choose every page or type the pages. The result is a new PDF with the signature built into the page. It is a simple signature image, not a certified digital signature, so check whether the form you are completing needs something stronger.'),
  'pdf-to-jpg': m('Choosing between a PDF and a picture',
    'Pictures are the right choice when you want to post a page in a chat, put it on a slide, attach it to a site that only takes images, or print it as a photo. A PDF is better when you need to keep text selectable, keep pages together, or send a document that must look identical everywhere.',
    'Resolution sets how sharp the picture is. At 72 dpi an A4 page is about 600 pixels wide, fine for a quick look on a phone. At 150 dpi it is about 1240 pixels wide, enough for most documents and presentations. At 300 dpi it is about 2480 pixels wide, which suits printing. Each step up makes the file several times larger.',
    'Large pages and long documents use more memory. The tool works one page at a time and releases each picture as soon as it is saved, so even long files usually complete on a phone. If you only need a few pages, type them so the tool skips the rest.'),
};
