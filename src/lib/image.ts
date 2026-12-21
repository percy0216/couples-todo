const MAX_SIZE = 1600
const QUALITY = 0.82

/**
 * Reduce la foto (máx. 1600px por lado, JPEG) antes de subirla.
 * Las fotos del celular pueden pesar varios MB; así suben mucho más rápido.
 * Si el navegador no puede leer la imagen, devuelve el archivo original.
 */
export async function compressImage(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', QUALITY),
    )
    // Si por algún motivo la versión comprimida pesa más, usamos la original
    return blob && blob.size < file.size ? blob : file
  } catch {
    return file
  }
}
