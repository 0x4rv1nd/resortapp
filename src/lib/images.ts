const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1540553016722-983e48a2cd10?auto=format&fit=crop&w=1200&q=80';

export function getPlaceholderImage(): string {
  return PLACEHOLDER_IMAGE;
}

export function getResortImage(imageUrl?: string | string[]): string {
  if (!imageUrl || imageUrl === '' || (Array.isArray(imageUrl) && imageUrl.length === 0)) {
    return PLACEHOLDER_IMAGE;
  }
  if (Array.isArray(imageUrl)) return imageUrl[0] || PLACEHOLDER_IMAGE;
  return imageUrl;
}

export function getUserAvatar(name?: string, imageUrl?: string): string {
  if (imageUrl) return imageUrl;
  const displayName = name || 'User';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random&color=fff`;
}