/**
 * POST /api/documents/upload
 * Upload dokumen jemaah ke Supabase Storage
 * Sesuai SystemRules.md §4.1 F8
 */
import { NextRequest, NextResponse } from 'next/server';
import { createServiceClientSync } from '@/lib/supabase/server';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const booking_id = formData.get('booking_id') as string;
    const doc_type = formData.get('doc_type') as string;
    const user_id = formData.get('user_id') as string;

    // Validasi
    if (!file || !booking_id || !doc_type || !user_id) {
      return NextResponse.json(
        { error: 'file, booking_id, doc_type, dan user_id diperlukan' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Format file tidak didukung. Gunakan JPG, PNG, atau PDF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Ukuran file terlalu besar. Maksimal 5MB.' },
        { status: 400 }
      );
    }

    const supabase = createServiceClientSync();

    // Generate path unik di Storage
    const timestamp = Date.now();
    const ext = file.name.split('.').pop() ?? 'jpg';
    const storagePath = `${user_id}/${booking_id}/${doc_type}_${timestamp}.${ext}`;

    // Upload ke bucket 'documents'
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('[API/documents/upload] Storage error:', uploadError);
      return NextResponse.json(
        { error: 'Gagal upload file. Silakan coba lagi.' },
        { status: 500 }
      );
    }

    // Generate signed URL (valid 7 hari)
    const { data: signedData } = await supabase.storage
      .from('documents')
      .createSignedUrl(storagePath, 7 * 24 * 60 * 60);

    const file_url = signedData?.signedUrl ?? '';

    // Cek apakah dokumen jenis ini sudah ada untuk booking ini
    const { data: existingDoc } = await supabase
      .from('documents')
      .select('id')
      .eq('booking_id', booking_id)
      .eq('doc_type', doc_type)
      .eq('user_id', user_id)
      .single();

    if (existingDoc) {
      // Update dokumen yang ada → reset ke pending
      const { error: updateError } = await supabase
        .from('documents')
        .update({
          file_url,
          file_name: file.name,
          file_size: file.size,
          status: 'pending',
          admin_notes: null,
          verified_at: null,
          verified_by: null,
          uploaded_at: new Date().toISOString(),
        })
        .eq('id', existingDoc.id);

      if (updateError) {
        return NextResponse.json({ error: 'Gagal update dokumen' }, { status: 500 });
      }

      return NextResponse.json({ success: true, action: 'updated', file_url });
    } else {
      // Insert dokumen baru
      const { error: insertError } = await supabase
        .from('documents')
        .insert({
          booking_id,
          user_id,
          doc_type,
          file_url,
          file_name: file.name,
          file_size: file.size,
          status: 'pending',
        });

      if (insertError) {
        return NextResponse.json({ error: 'Gagal simpan dokumen' }, { status: 500 });
      }

      return NextResponse.json({ success: true, action: 'created', file_url });
    }
  } catch (error) {
    console.error('[API/documents/upload] Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
