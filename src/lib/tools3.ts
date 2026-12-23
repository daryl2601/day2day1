import type { ToolDef } from './tools';

export const FILE_TOOLS: ToolDef[] = [
  {
    slug: 'image-to-pdf', name: 'Image to PDF Converter', short: 'Turn photos and screenshots into one PDF.', icon: '📑', group: 'Files & documents',
    title: 'Free Image to PDF Converter (JPG, PNG to PDF, No Upload)', description: 'Combine photos, scans and screenshots into one PDF. Reorder pages, pick A4 or Letter, and download. Free, private, works in your browser with no upload.',
    intro: [
      'Job portals, schools, banks and offices keep asking for “one PDF”. You have photos of a certificate, a receipt and an ID on your phone, and no easy way to join them. This tool turns any set of pictures into a single PDF in a few taps.',
      'It runs entirely in your browser. Your pictures are never uploaded to a server, so ID cards, certificates and bank slips stay on your device. That also means it works fast on a slow connection once the page has loaded.',
    ],
    steps: ['Tap the file box and choose one or more pictures. Photos from your gallery and screenshots both work.', 'Check the page order. Use Up and Down to move a page and Remove to drop one.', 'Choose A4, Letter, or Fit picture if you want each page to match its image.', 'Tap Make PDF, then Download PDF.', 'Open the file once to confirm every page looks right before you send it.'],
    tips: ['Take photos in daylight, flat on a table, so text is sharp.', 'Crop out your fingers and the table before converting.', 'If the PDF is too big to upload, shrink the pictures first with the Image Compressor.', 'Name the file clearly, such as “Ada-Obi-CV-and-certificates.pdf”.', 'For a long document, add pages in order and check the order list before you convert.'],
    faq: [
      { q: 'Are my pictures uploaded anywhere?', a: 'No. Everything is done in your browser. Close the page and nothing is kept.' },
      { q: 'Which pictures work?', a: 'JPG, PNG and WebP. Most phone photos and screenshots are fine.' },
      { q: 'How many pages can I add?', a: 'Up to 40 pictures at a time.' },
      { q: 'Why is my PDF large?', a: 'Big photos make big PDFs. Pages are kept at up to 2400 px on the longest side. Shrink the pictures first if a portal has a size limit.' },
      { q: 'Can I turn a PDF into pictures?', a: 'Not yet. This tool goes from pictures to PDF only.' },
    ],
  },
  {
    slug: 'image-compressor', name: 'Image Compressor', short: 'Shrink photos for forms, email and WhatsApp.', icon: '🗜️', group: 'Files & documents',
    title: 'Free Image Compressor: Reduce Photo Size Online (No Upload)', description: 'Make JPG, PNG and WebP pictures smaller for job portals, school forms and WhatsApp. See the before and after size. Free and private, runs in your browser.',
    intro: [
      'Many forms say “upload a picture under 200 KB” while a phone photo is 3 MB or more. This tool shrinks the picture so it fits, and shows the size before and after so you know it worked.',
      'Compression happens on your device. Nothing is uploaded, which also saves your data bundle.',
    ],
    steps: ['Choose one or more pictures.', 'Pick the longest side. 1600 px is good for most forms, 1200 px for WhatsApp.', 'Lower the quality slider if the file is still too big.', 'Check the new size next to each picture.', 'Tap Download on the ones you want.'],
    tips: ['Reducing the longest side saves far more space than lowering quality.', 'Stay above 60% quality for pictures with text.', 'Choose JPG if a site rejects WebP.', 'Passport photos usually need a plain background and a size limit. Check the form’s rules first.'],
    faq: [
      { q: 'Is it free?', a: 'Yes, with no sign-up and no limit.' },
      { q: 'Are my photos uploaded?', a: 'No. They are processed in your browser and stay on your device.' },
      { q: 'Does it keep transparent backgrounds?', a: 'JPG has no transparency, so transparent areas become white. WebP keeps them.' },
      { q: 'Will quality drop?', a: 'Slightly. At 75% most people cannot see the difference on a phone screen.' },
    ],
  },
  {
    slug: 'qr-code-generator', name: 'QR Code Generator', short: 'Make a QR code for a link, number or text.', icon: '🔳', group: 'Files & documents',
    title: 'Free QR Code Generator (Link, Text, WhatsApp, Download PNG)', description: 'Create a QR code for any link, WhatsApp chat or text and download it as a PNG. Free, no sign-up, no expiry, made in your browser.',
    intro: [
      'A QR code lets someone open your shop page, menu, WhatsApp chat or Wi-Fi details by pointing a camera at it. This generator makes a clean code you can print on a flyer, a receipt or a shop window.',
      'The code is created on your device and never expires, because it simply contains your text. Nothing is tracked and nothing is stored on a server.',
    ],
    steps: ['Type or paste your link or text.', 'For WhatsApp, use the WhatsApp Link Generator first and paste the link here.', 'Keep the colour dark for the best scanning.', 'Pick a size. Large is best for print.', 'Tap Download PNG and test it with your phone camera before printing.'],
    tips: ['Print it at least 2.5 cm wide.', 'Keep a white border around the code.', 'Shorter links make simpler codes that scan faster.', 'Always test the printed code before you make many copies.'],
    faq: [
      { q: 'Does the QR code expire?', a: 'No. It holds your text directly, so it works as long as the link itself works.' },
      { q: 'Is anything stored?', a: 'No. The code is drawn in your browser.' },
      { q: 'Can I use it for business?', a: 'Yes. It is free for personal and business use.' },
    ],
  },
  {
    slug: 'word-counter', name: 'Word Counter', short: 'Count words, characters and reading time.', icon: '🔠', group: 'Files & documents',
    title: 'Free Word Counter: Words, Characters, Sentences, Reading Time', description: 'Count words, characters, sentences and paragraphs, see reading and speaking time, and check a word limit. Free and private, saved on your device.',
    intro: [
      'Essays, scholarship statements, cover letters and captions often come with a word limit. Paste your text and see the count update as you type, with a clear note of how many words you have left.',
      'Your text is saved only in your browser so you can come back to it later, and it is never sent to a server.',
    ],
    steps: ['Paste or type your text.', 'Read the live counts for words, characters, sentences and paragraphs.', 'Set a word limit to see how many words are left or over.', 'Edit until you are inside the limit.', 'Tap Clear when you are done.'],
    tips: ['Cut filler words like “very”, “really” and “in order to”.', 'Reading time uses 200 words a minute, and speaking time 130.', 'Some forms count characters with spaces, others without. Check which one yours uses.'],
    faq: [
      { q: 'How are words counted?', a: 'Any group of characters separated by spaces or line breaks counts as one word.' },
      { q: 'Is my text saved?', a: 'Only in your own browser, so it is there when you return. Clear it any time.' },
      { q: 'Is there a limit on length?', a: 'No fixed limit. Very long texts may be slower on older phones.' },
    ],
  },
];

export const FILE_MORE: Record<string, { h: string; p: string[] }> = {
  'image-to-pdf': { h: 'Getting a clean PDF from your phone', p: ['Most upload problems come from the picture, not the PDF. Lay the paper flat, switch on a light that does not cast your shadow on it, and hold the phone directly above so the page is not skewed. Fill the frame with the page so the text is large and easy to read.', 'If a portal says “PDF only, under 2 MB”, add your pages here, then check the size shown on the download button. If it is too big, run the pictures through the Image Compressor at 1200 or 1600 px and convert again. Most multi-page documents end up well under the limit this way.'] },
  'image-compressor': { h: 'What size should a picture be?', p: ['For a form or portal, 1000 to 1600 pixels on the longest side is plenty, because the picture is usually shown small. For WhatsApp, 1200 pixels keeps photos sharp while using much less data. Only keep the original size when you plan to print the picture large.', 'File size depends on both dimensions and quality. Halving the width and height cuts the pixel count to a quarter, which is why shrinking the size works better than turning quality right down. A good routine is to pick 1600 px, keep quality near 75%, and look at the result. If it is still too large, drop to 1200 px.'] },
  'qr-code-generator': { h: 'Making a QR code people can actually scan', p: ['Scanning fails mostly because of printing, not because of the code. Keep strong contrast between the dark squares and the white background, leave an empty border around the code, and avoid printing it on shiny or curved surfaces that reflect light.', 'Test with more than one phone, and from the distance people will really stand at. For a shop window, make the code bigger. For a business card, keep the link short so the code stays simple.'] },
  'word-counter': { h: 'Writing to a word limit', p: ['A limit is easier to hit if you write first and trim later. Get all your ideas down, then cut repeated points, long introductions and sentences that start with “I would like to say that”. Most drafts lose ten to twenty percent with no loss of meaning.', 'Read your text aloud once. If you run out of breath in a sentence, split it. The reading time shown above is a useful check for speeches and presentations as well as essays.'] },
};
