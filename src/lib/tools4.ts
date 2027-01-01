import type { ToolDef } from './tools';

const FAQ_FREE = { q: 'Is it free, and do I need an account?', a: 'It is free and needs no account. There is no limit and no watermark.' };
const FAQ_PRIV = { q: 'Are my files uploaded anywhere?', a: 'No. The work happens inside your browser on your own device, so your files never reach our servers.' };

const kbTool = (n: number, forWhat: string, tip: string): ToolDef => ({
  slug: `compress-image-to-${n}kb`, name: `Compress Image to ${n}KB`, short: `Get a photo under ${n} KB for forms and portals.`, icon: '🗜️', group: 'File tools',
  title: `Compress Image to ${n}KB Online, Free and Private`,
  description: `Reduce a JPG, PNG or WebP photo to under ${n} KB in your browser. See the size before and after. Free, no sign-up, nothing uploaded.`,
  intro: [
    `Some websites reject any picture above ${n} KB, and a phone photo is often 20 times bigger. This tool shrinks your picture to fit under ${n} KB and shows the exact size before and after, so you know it will be accepted.`,
    `It lowers the quality only as far as needed. If quality alone cannot get there, it makes the picture slightly smaller in pixels. ${forWhat}`,
  ],
  steps: ['Choose one or more pictures from your phone or computer.', `Wait a moment while each one is shrunk to under ${n} KB.`, 'Check the new size next to each file.', 'Tap Download, then upload the new file to your form.'],
  tips: [tip, 'If a result still looks too soft, crop the picture first so the subject fills the frame, then shrink it.', 'Keep your original. Shrinking is a one way change.', 'Some forms also fix the width and height in pixels. Check the rules on the form itself.'],
  faq: [
    { q: `Will the result be exactly ${n} KB?`, a: `It will be at or just under ${n} KB. Forms usually ask for a maximum, so a slightly smaller file is accepted.` },
    { q: 'Why did the tool say it could not reach the size?', a: 'Very large or very detailed pictures can need more than the tool is willing to damage them. Crop first, or pick a bigger limit.' },
    FAQ_PRIV, FAQ_FREE,
  ],
});

const pdfTool = (mb: number, tip: string): ToolDef => ({
  ...(mb === 1 ? { canonicalSlug: 'compress-pdf-to-1mb' } : {}), slug: `compress-pdf-under-${mb}mb`, name: `Compress PDF Under ${mb}MB`, short: `Shrink a PDF to fit a ${mb} MB upload limit.`, icon: '📄', group: 'File tools',
  title: `Compress PDF Under ${mb}MB Online, Free and Private`,
  description: `Make a PDF smaller than ${mb} MB for job portals, school and visa forms. Runs in your browser, nothing is uploaded. Read the quality note first.`,
  intro: [
    `Application portals often refuse a PDF bigger than ${mb} MB, and scans and photo PDFs are usually far larger. This tool shrinks the file until it fits, trying gentle settings first and getting stronger only if it must.`,
    'To do this reliably in a browser, each page is turned into a picture. Pages look the same on screen, but the text can no longer be selected or searched. If your PDF is mostly scanned pages that makes no difference at all.',
  ],
  steps: ['Choose your PDF.', 'Wait while each page is rebuilt. Long files take longer.', 'Check the new size.', 'Download it and upload it to your portal.'],
  tips: [tip, 'Remove pages you do not need before shrinking. Fewer pages means a smaller file at better quality.', 'Keep the original PDF if it has text you may need to copy later.', 'Password protected PDFs must be unlocked first.'],
  faq: [
    { q: 'Will quality drop?', a: 'Yes, a little. Small print may soften, which is why the tool tries the gentlest setting that fits first.' },
    { q: 'Can I still select text afterwards?', a: 'No. Pages become pictures, so text cannot be selected or searched in the new file.' },
    { q: 'What if it cannot reach the size?', a: 'The tool tells you. Split the document into two files or remove pages, then try again.' },
    FAQ_PRIV,
  ],
});

export const NEW_FILE_TOOLS: ToolDef[] = [
  kbTool(20, 'A 20 KB limit is common on exam and ID portals.', 'For a 20 KB limit, crop tightly. A small, simple picture compresses far better than a wide busy one.'),
  kbTool(50, 'A 50 KB limit is common for signatures and profile photos.', 'Plain backgrounds compress best. A signature on white paper shrinks very well.'),
  kbTool(100, 'A 100 KB limit is common for passport style photos and certificates.', 'For ID photos, face the camera in even light. Shadows and noise make files bigger.'),
  kbTool(200, 'A 200 KB limit is common on job portals and school forms.', 'If you also need an exact size in pixels, resize first with the passport photo resizer, then shrink.'),
  {
    slug: 'heic-to-jpg', name: 'HEIC to JPG Converter', short: 'Turn iPhone HEIC photos into JPG.', icon: '🖼️', group: 'File tools',
    title: 'HEIC to JPG Converter, Free and Private (No Upload)',
    description: 'Convert iPhone HEIC and HEIF photos to JPG in your browser. Batch convert many pictures at once. Free, no sign-up, nothing is uploaded.',
    intro: ['iPhones save photos as HEIC, a format many websites, Windows PCs and Android phones cannot open. This tool turns HEIC pictures into ordinary JPG files that work everywhere.', 'You can choose many photos at once. Conversion runs on your device, so nothing is uploaded and no data bundle is spent.'],
    steps: ['Choose one or more HEIC files.', 'Wait while they are converted. The first run loads the converter, so it takes a moment longer.', 'Download each JPG.'],
    tips: ['To avoid HEIC in future, set iPhone Settings, Camera, Formats to Most Compatible.', 'Large batches use memory. Do 20 or 30 at a time on an older phone.', 'Live Photos convert to a still image.', 'If you need a smaller file afterwards, use the image compressor.'],
    faq: [{ q: 'Is quality lost?', a: 'JPG is slightly lossy, but the tool uses a high quality setting that looks the same to the eye.' }, { q: 'Does it work with HEIF files?', a: 'Yes, both extensions are accepted.' }, FAQ_PRIV, FAQ_FREE],
  },
  {
    slug: 'webp-to-jpg', name: 'WebP to JPG Converter', short: 'Turn WebP pictures into JPG.', icon: '🖼️', group: 'File tools',
    title: 'WebP to JPG Converter, Free and Private',
    description: 'Convert WebP images to JPG in your browser, many at once. Transparent areas become white. Free, no sign-up, nothing is uploaded.',
    intro: ['WebP is common on the web, but many forms, apps and editors still want JPG. This tool converts WebP pictures to JPG in a moment.', 'Everything happens in your browser, so your pictures stay on your device.'],
    steps: ['Choose your WebP files.', 'They convert straight away.', 'Download the JPG files.'],
    tips: ['JPG has no transparency, so transparent areas become white. Use WebP to PNG if you need to keep them.', 'Photos suit JPG. Logos and screenshots usually look better as PNG.', 'Convert many at once by selecting several files.', 'Need it smaller? Use the image compressor next.'],
    faq: [{ q: 'What happens to transparent backgrounds?', a: 'They become white in the JPG.' }, { q: 'Is there a file limit?', a: 'Up to 30 files at a time. Your device memory is the real limit.' }, FAQ_PRIV, FAQ_FREE],
  },
  {
    slug: 'webp-to-png', name: 'WebP to PNG Converter', short: 'Turn WebP pictures into PNG.', icon: '🖼️', group: 'File tools',
    title: 'WebP to PNG Converter, Free and Private',
    description: 'Convert WebP images to PNG and keep transparent backgrounds. Runs in your browser, many files at once, nothing uploaded.',
    intro: ['PNG keeps sharp edges and transparent backgrounds, which makes it the right choice for logos, icons and screenshots. This tool converts WebP files to PNG.', 'It runs on your device and nothing is uploaded.'],
    steps: ['Choose your WebP files.', 'They convert straight away.', 'Download the PNG files.'],
    tips: ['PNG files are bigger than WebP or JPG. That is normal.', 'For photos you plan to email, JPG is usually the smaller choice.', 'Transparent areas stay transparent.', 'Select several files to convert them in one go.'],
    faq: [{ q: 'Is transparency kept?', a: 'Yes, PNG supports it and the tool keeps it.' }, { q: 'Why is the PNG bigger?', a: 'PNG stores every pixel exactly, with no loss, so photos get large.' }, FAQ_PRIV, FAQ_FREE],
  },
  {
    slug: 'merge-pdf', name: 'Merge PDF Files', short: 'Combine PDFs into one, in the order you choose.', icon: '📚', group: 'File tools',
    title: 'Merge PDF Files Online, Free and Private',
    description: 'Combine several PDFs into one file and reorder them before you merge. Runs in your browser, so nothing is uploaded. Free, no sign-up.',
    intro: ['Applications often ask for one PDF, while your documents are spread over several files. This tool joins them into a single PDF in the order you choose.', 'Use the arrows to put the files in order, then merge. Your files never leave your device.'],
    steps: ['Add two or more PDFs.', 'Use the up and down arrows to set the order.', 'Remove any file you added by mistake.', 'Tap Merge PDFs, then download the result.'],
    tips: ['Name your files with numbers first (1, 2, 3) so they are easy to order.', 'Merging keeps text selectable. Nothing is turned into pictures.', 'If the merged file is too big for a portal, shrink it with Compress PDF.', 'Password protected files must be unlocked first.'],
    faq: [{ q: 'Can I use only some pages of a file?', a: 'Yes. Type a page range such as 1-3,5 next to a file to use only those pages. To reorder pages inside one file, split it first and merge the parts in the order you want.' }, { q: 'Is there a size limit?', a: 'No fixed limit, but very large files can be slow on older phones.' }, FAQ_PRIV, FAQ_FREE],
  },
  pdfTool(1, 'For a 1 MB limit, scanned pages at normal size usually fit. Photos of documents shrink more than you expect.'),
  pdfTool(2, 'If you have a few large photo pages, this limit is usually reachable with little visible change.'),
  {
    slug: 'passport-photo-resizer', name: 'Passport Photo Resizer', short: 'Crop and resize a photo to a set size and file limit.', icon: '🪪', group: 'File tools',
    title: 'Passport Photo Resizer for Forms, Free and Private',
    description: 'Crop and resize a photo to a standard passport size or your own pixel size, with an optional file size limit. Runs in your browser.',
    intro: ['Passport and application forms are strict about the size of your photo. This tool crops your picture to the right shape, resizes it to exact pixels and, if you want, keeps the file under a size limit.', 'Sizes for the US and UK come from the governments\u2019 own pages, with the date we checked. For any other form, choose a custom size and type the pixels it asks for.'],
    steps: ['Choose your photo.', 'Pick a size, or enter your own width and height.', 'Zoom and move the picture until the face is centred.', 'Choose a maximum file size if the form has one.', 'Tap Make my photo and download it.'],
    tips: ['Take the photo against a plain light wall, facing the camera, in even daylight.', 'Do not use filters or beauty modes. Rejections are common for edited photos.', 'Leave a little space above the head.', 'This tool resizes. It does not check whether your photo meets every official rule.'],
    faq: [{ q: 'Where do the preset sizes come from?', a: 'The US size comes from the US State Department photo page and the UK size from gov.uk. Both are shown with the date we checked them. Rules change, so confirm on your form.' }, { q: 'My country is not listed.', a: 'Pick Custom size and enter the pixel size from your own application instructions.' }, { q: 'Does it remove the background?', a: 'No. Photograph yourself against a plain light background to begin with.' }, FAQ_PRIV],
  },
];

const m = (h: string, ...p: string[]) => ({ h, p });
const KBP = (n: number) => m(`Getting under ${n} KB without ruining the picture`, `A file size limit is really a limit on how much detail a picture can hold. The tool first lowers the quality in small steps, because the eye forgives that more than a smaller picture. Only when that is not enough does it reduce the pixel size. If you have a choice, start with a picture where the subject fills the frame, because cropping out empty space is the cheapest way to save bytes.`, `Remember that the form may also fix the dimensions. A ${n} KB limit and a 600 by 600 pixel requirement are two separate rules, and both must be met. Shrinking never makes your original worse, because the original stays on your device unchanged.`, 'Always open the result and look at it before you upload. If the face or text is hard to read, pick a larger limit if the form allows one, or retake the photo in better light.');
const PDFP = (mb: number) => m(`Getting a PDF under ${mb} MB`, `Most oversized PDFs are scans or phone photos saved as pages, and those shrink well because the pictures inside are far larger than they need to be on screen. The tool tries a gentle setting first, checks the size, and only gets stronger if the file is still too large.`, 'The honest trade off is that pages become pictures. They look right, but text is no longer selectable. If you need searchable text, keep a copy of the original and send the shrunken one only where a size limit forces you to.', `If the result is still over ${mb} MB, the document is probably too long for that limit. Split it into two files, or remove cover pages and blank pages. Check the portal's rules too, because some accept several smaller files.`);
export const NEW_FILE_MORE: Record<string, { h: string; p: string[] }> = {
  'compress-image-to-20kb': KBP(20), 'compress-image-to-50kb': KBP(50), 'compress-image-to-100kb': KBP(100), 'compress-image-to-200kb': KBP(200),
  'compress-pdf-under-1mb': PDFP(1), 'compress-pdf-under-2mb': PDFP(2),
  'heic-to-jpg': m('Why iPhone photos will not open elsewhere', 'HEIC stores the same picture in about half the space of JPG, which is why Apple made it the default. The catch is support. Many websites, older Windows versions and some Android apps cannot read it, so uploads fail with a vague error.', 'Converting to JPG solves that. JPG is slightly lossy, but at the high quality setting used here the difference is not visible. If you take many photos for forms, switch the camera to Most Compatible and you will not need to convert again.', 'This converter works in your browser using your own device. That matters for private photos such as IDs, because nothing is sent to a server.'),
  'webp-to-jpg': m('When to choose JPG over WebP', 'WebP makes pictures smaller on the web, but editors, printers, school portals and older phones often only accept JPG. Converting is the quick fix when a download arrives as WebP and you need something that opens anywhere.', 'JPG suits photos. It cannot store transparency, so any see through area turns white. If your picture is a logo or a graphic with a see through background, choose PNG instead.', 'Everything happens on your device, so you can convert private pictures without worrying where they go.'),
  'webp-to-png': m('When PNG is the right choice', 'PNG is lossless and keeps transparency, which is why designers use it for logos, icons, stickers and screenshots. If you downloaded a logo as WebP and need to place it on a coloured slide or flyer, PNG keeps the background see through.', 'The cost is size. A photo saved as PNG can be five times bigger than the same photo as JPG. For photos you plan to email or upload, JPG is usually the better choice.', 'Conversion runs in your browser, so nothing is uploaded.'),
  'merge-pdf': m('Putting your documents in the right order', 'Most applications want one PDF in a sensible order: a cover letter, then your CV, then certificates. Add your files, then use the arrows to move them until the order reads naturally to someone seeing it for the first time.', 'Merging copies the pages exactly, so text stays selectable and nothing is turned into pictures. If the combined file is too large for the portal, use the compress PDF tool afterwards, and remember that this will turn pages into pictures.', 'Your PDFs are joined on your own device and are never uploaded, which matters for documents such as IDs and certificates.'),
  'passport-photo-resizer': m('Getting a photo accepted first time', 'Most rejections are about the picture itself, not the size: shadows on the face, a patterned background, glasses glare, filters or a tilted head. Fix those when you take the photo, because no resizer can repair them afterwards.', 'Use this tool for the technical part. Pick the size, line up the face with the zoom and move controls, and add a file size limit if your form has one. The tool keeps the exact pixel size and lowers only the quality to meet the limit.', 'Official rules change, so the sizes shown here carry the source and the date we checked. For any country not listed, use the custom size and copy the numbers from your own form.'),
};
