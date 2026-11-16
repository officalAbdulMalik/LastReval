import { showNotificationTopic } from "@/lib/constants";

const FIREBASE_MESSAGING_CONSOLE = "https://console.firebase.google.com/project/_/messaging";

/** How to tell viewers who saved this title about a new episode (free, from the console). */
export function NotifyCallout({ showId }: { showId: string }) {
  return (
    <aside className="rounded-2xl border border-line bg-surface p-5 text-sm text-soft">
      <p className="font-semibold text-bright">Tell viewers about new episodes</p>
      <p className="mt-1">
        Everyone with this title in My List gets app notifications sent to the topic{" "}
        <code className="rounded bg-foreground/10 px-1.5 py-0.5 text-foreground">
          {showNotificationTopic(showId)}
        </code>
        . Send one from{" "}
        <a
          href={FIREBASE_MESSAGING_CONSOLE}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-accent underline-offset-4 hover:underline"
        >
          Firebase console → Messaging
        </a>{" "}
        → New campaign → Notifications → Target: Topic.
      </p>
    </aside>
  );
}
