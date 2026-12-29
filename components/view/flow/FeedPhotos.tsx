import Note from "@/components/ui/display/Note";
import type { ProfilePhoto } from "@/types/dating";

/** The photos cut out of the image, as they are in the feed. */
export default function FeedPhotos({ photos }: { photos: readonly ProfilePhoto[] }) {
  return (
    <div className="space-y-2">
      <ul className="flex flex-wrap gap-2 px-1">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo.url} alt={`Photo ${i + 1}`} className="h-20 w-auto rounded-md border border-border" />
          </li>
        ))}
      </ul>
      <Note>{photos.length} photos uploaded. She is in the feed now.</Note>
    </div>
  );
}
