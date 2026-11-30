import { slugifyFilename } from './formatters';

interface DownloadQrOptions {
  svgElement: SVGSVGElement;
  guestName: string;
  coupleTitle: string;
  weddingDate: string;
  token: string;
}

export async function downloadQrPassPng({
  svgElement,
  guestName,
  coupleTitle,
  weddingDate,
  token,
}: DownloadQrOptions): Promise<void> {
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgElement);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Gagal memproses gambar QR.'));
      image.src = url;
    });

    const width = 760;
    const height = 980;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas context tidak tersedia.');
    }

    // Warm ivory stationery background
    ctx.fillStyle = '#F8F5F0';
    ctx.fillRect(0, 0, width, height);

    // Subtle hairline border
    ctx.strokeStyle = 'rgba(64, 53, 47, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, width - 72, height - 72);

    // Header text
    ctx.fillStyle = '#514A45';
    ctx.font = '500 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRIVATE WEDDING PASS', width / 2, 110);

    // Couple Title
    ctx.fillStyle = '#40352F';
    ctx.font = 'italic 48px Georgia, serif';
    ctx.fillText(coupleTitle, width / 2, 172);

    ctx.fillStyle = '#8A7356';
    ctx.font = '500 18px sans-serif';
    ctx.fillText(weddingDate.toUpperCase(), width / 2, 212);

    // White QR plate
    const plateSize = 440;
    const plateX = (width - plateSize) / 2;
    const plateY = 258;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(plateX, plateY, plateSize, plateSize);
    ctx.strokeStyle = 'rgba(64, 53, 47, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plateX, plateY, plateSize, plateSize);

    const qrSize = 360;
    const qrX = (width - qrSize) / 2;
    const qrY = plateY + (plateSize - qrSize) / 2;
    ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

    // Guest Name & Token
    ctx.fillStyle = '#514A45';
    ctx.font = '500 16px sans-serif';
    ctx.fillText('TAMU UNDANGAN', width / 2, 765);

    ctx.fillStyle = '#40352F';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(guestName, width / 2, 814, width - 140);

    ctx.fillStyle = '#8A7356';
    ctx.font = '500 15px monospace';
    ctx.fillText(`Kode Undangan: ${token}`, width / 2, 868);

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName = slugifyFilename(guestName) || 'tamu';
    link.href = pngUrl;
    link.download = `undangan-qr-${safeName}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}
