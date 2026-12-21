import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';

async function generatePDF() {
  const pdfDoc = await PDFDocument.create();
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage([595.28, 841.89]); // A4 page size
  const { width, height } = page.getSize();
  const margin = 40;
  let y = height - margin;

  function addTitle(text) {
    page.drawText(text, { x: margin, y, size: 22, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
    y -= 24;
  }

  function addSubtitle(text) {
    page.drawText(text, { x: margin, y, size: 12, font: fontBold, color: rgb(0.1, 0.35, 0.65) });
    y -= 16;
  }

  function addSectionHeader(text) {
    y -= 8;
    if (y < 60) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = height - margin;
    }
    page.drawText(text.toUpperCase(), { x: margin, y, size: 11, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
    y -= 4;
    page.drawLine({
      start: { x: margin, y },
      end: { x: width - margin, y },
      thickness: 1,
      color: rgb(0.7, 0.7, 0.7),
    });
    y -= 14;
  }

  function addText(text, size = 9.5, isBold = false, color = rgb(0.2, 0.2, 0.2)) {
    if (y < 50) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = height - margin;
    }
    const font = isBold ? fontBold : fontRegular;
    page.drawText(text, { x: margin, y, size, font, color });
    y -= size + 4;
  }

  function addBullet(text) {
    if (y < 50) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = height - margin;
    }
    page.drawText('•', { x: margin + 8, y, size: 9.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
    const maxChars = 85;
    if (text.length > maxChars) {
      const words = text.split(' ');
      let line1 = '';
      let line2 = '';
      let line3 = '';
      for (const w of words) {
        if ((line1 + ' ' + w).length <= maxChars) {
          line1 += (line1 ? ' ' : '') + w;
        } else if ((line2 + ' ' + w).length <= maxChars) {
          line2 += (line2 ? ' ' : '') + w;
        } else {
          line3 += (line3 ? ' ' : '') + w;
        }
      }
      page.drawText(line1, { x: margin + 20, y, size: 9, font: fontRegular, color: rgb(0.2, 0.2, 0.2) });
      y -= 12;
      if (line2) {
        page.drawText(line2, { x: margin + 20, y, size: 9, font: fontRegular, color: rgb(0.2, 0.2, 0.2) });
        y -= 12;
      }
      if (line3) {
        page.drawText(line3, { x: margin + 20, y, size: 9, font: fontRegular, color: rgb(0.2, 0.2, 0.2) });
        y -= 12;
      }
    } else {
      page.drawText(text, { x: margin + 20, y, size: 9, font: fontRegular, color: rgb(0.2, 0.2, 0.2) });
      y -= 12;
    }
  }

  // Header
  addTitle('RISHI BISWAS');
  addSubtitle('Full Stack Developer | Frontend & Web Applications');
  addText('Phone: +91-9625065557  |  Email: rexbiswas1@gmail.com  |  Location: Karol Bagh, New Delhi, India', 9, false, rgb(0.3, 0.3, 0.3));
  addText('LinkedIn: linkedin.com/in/rishi-biswas-0474a6258  |  GitHub: github.com/Rexbiswas', 9, false, rgb(0, 0.35, 0.65));

  // About Me
  addSectionHeader('Professional Summary');
  addText('Full Stack Developer experienced in building responsive web applications using React,', 9.5);
  addText('Next.js, Vite, Node.js, Express, MongoDB, PostgreSQL, and REST APIs. Experienced with', 9.5);
  addText('real-time Socket.IO and WebSockets, D3.js, VS Code extension development, npm publishing,', 9.5);
  addText('and interactive motion with Three.js, GSAP, Framer Motion, and Vercel deployment.', 9.5);

  // Experience
  addSectionHeader('Professional Experience');
  addText('Freelance Web Developer & Designer | International School of Design (INSD)', 10, true);
  addText('February 2026 | Karol Bagh, New Delhi, India', 8.5, false, rgb(0.4, 0.4, 0.4));
  y -= 2;
  addBullet('Developed and refined responsive institutional web interfaces.');
  addBullet('Translated stakeholder requirements and brand direction into accessible desktop and mobile layouts.');
  addBullet('Engineered smooth scrolling and interactive motion workflows using GSAP, Lenis, and Three.js.');
  addBullet('Integrated frontend media assets and modular UI components.');
  addBullet('Audited staging and production deployments using Google Lighthouse.');

  // Projects
  addSectionHeader('Selected Projects');
  addText('Syncode — Collaborative Coding VS Code Extension (Phase 1)', 10, true);
  addText('Stack: TypeScript, VS Code API, WebviewView, Mocha', 8.5, false, rgb(0, 0.4, 0.8));
  addText('Collaborative coding extension with room management, participant presence, roles, and', 9);
  addText('shared workspace previews inside a CSP-protected WebviewView sidebar.', 9);
  y -= 4;

  addText('Digital Times — Real-Time Digital Publication Platform', 10, true);
  addText('Live: https://digitaltimes.vercel.app/  |  GitHub: https://github.com/Rexbiswas/digitaltimes', 8.5, false, rgb(0, 0.4, 0.8));
  addText('Next.js 16, React 19, Socket.IO, D3.js, Express.js, MongoDB/Mongoose with RSS parsing,', 9);
  addText('Cron jobs, JWT security, and real-time editorial updates.', 9);
  y -= 4;

  addText('Coral Cookies — Interactive 3D & Physics E-Commerce Storefront', 10, true);
  addText('Live: https://coralcookies.vercel.app/  |  GitHub: https://github.com/Rexbiswas/coralcookies', 8.5, false, rgb(0, 0.4, 0.8));
  addText('React 19, Vite 6, Express.js, MongoDB, Three.js, Matter.js, GSAP, Framer Motion, Nodemailer, jsPDF.', 9);
  y -= 4;

  addText('Lumora Books Library — 3D Interactive Book Library App', 10, true);
  addText('Live: https://lumora-books-library.vercel.app/  |  GitHub: https://github.com/Rexbiswas/lumora-books-library', 8.5, false, rgb(0, 0.4, 0.8));
  addText('Next.js 16, React 19, Three.js, React Three Fiber, Drei, GSAP, Lenis, MongoDB/Mongoose.', 9);
  y -= 4;

  addText('Rex DevKit — Open-Source JS/TS Toolkit (@rexbiswas/devkit)', 10, true);
  addText('Website: https://rexdev-web.rexbiswas1.workers.dev/  |  npm install @rexbiswas/devkit', 8.5, false, rgb(0, 0.4, 0.8));
  addText('7 core utility modules, 59 typed functions, 0 runtime dependencies.', 9);

  // Technical Skills
  addSectionHeader('Technical Skills');
  addText('• Languages: JavaScript, TypeScript, Python, R, C, C++, HTML5, CSS3', 9);
  addText('• Frontend: React 19, Next.js 16, Vite 6, React Router v7, React Compiler, Tailwind CSS v4, Bootstrap, DaisyUI', 9);
  addText('• Backend & Real-Time: Node.js, Express.js, NestJS, FastAPI, PHP, REST APIs, Socket.IO, WebSockets, Nodemailer, jsPDF', 9);
  addText('• Databases & ORM: MongoDB, Mongoose, PostgreSQL, Prisma, Redis, MySQL, SQLite', 9);
  addText('• UI, 3D & Data Viz: Three.js, React Three Fiber, Drei, D3.js, WebGL, GSAP, Framer Motion, Lenis, Matter.js', 9);
  addText('• Tools & Testing: Git, GitHub, npm, Vercel, VS Code Extension API, Mocha, ESLint 9, Concurrently', 9);

  // Education
  addSectionHeader('Education');
  addText('Indira Gandhi National Open University (IGNOU) — B.A. (Hons) Economics (September 2022 – 2025)', 9.5, true);
  addText('CBSE Senior Secondary (Class XII) (2021 – 2022)  |  CBSE Secondary (Class X) (2019 – 2020)', 9);

  // Certifications
  addSectionHeader('Certifications');
  addText('Generative AI: From Prompts to Partnership — LinkedIn Learning (November 2026)', 9.5, true);
  addText('Skills: AI Literacy, Artificial Intelligence, Generative AI', 9);

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync('./public/resume.pdf', pdfBytes);
  console.log('Successfully generated ./public/resume.pdf');
}

generatePDF().catch(console.error);
