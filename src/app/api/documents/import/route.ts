import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { jsonError } from '@/lib/http';
import {
  CORRUPT_FILE_MESSAGE,
  docxToHtml,
  mdToHtml,
  titleFromFilename,
  txtToHtml,
  validateUpload,
} from '@/lib/import';
import { prisma } from '@/lib/prisma';
import { MAX_CONTENT_LENGTH } from '@/lib/schemas';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return jsonError('Please sign in to continue.', 401);

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return jsonError('Upload a file using the "file" field.', 400);
    }

    const file = form.get('file');
    if (!(file instanceof File)) {
      return jsonError('Upload a file using the "file" field.', 400);
    }

    const check = validateUpload(file.name, file.size);
    if (!check.valid || !check.extension) {
      return jsonError(check.error ?? 'That file cannot be imported.', check.status ?? 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    let html: string;
    try {
      if (check.extension === '.docx') {
        html = await docxToHtml(buffer);
      } else if (check.extension === '.md') {
        html = mdToHtml(buffer.toString('utf8'));
      } else {
        html = txtToHtml(buffer.toString('utf8'));
      }
    } catch (error) {
      console.error('POST /api/documents/import parse error:', error);
      return jsonError(CORRUPT_FILE_MESSAGE, 422);
    }

    if (html.length > MAX_CONTENT_LENGTH) {
      return jsonError('That file has too much content to import. Try a shorter file.', 400);
    }

    const doc = await prisma.document.create({
      data: { title: titleFromFilename(file.name), content: html, ownerId: user.id },
      select: { id: true },
    });
    return NextResponse.json({ id: doc.id });
  } catch (error) {
    console.error('POST /api/documents/import error:', error);
    return jsonError('Could not import this file. Please try again.', 500);
  }
}
