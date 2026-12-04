import { PRIVACY_EFFECTIVE_DATE, PRIVACY_SECTIONS, PRIVACY_TITLE } from '@views/privacy/config/document';
import { PrivacySection } from '@views/privacy/ui/PrivacySection';

export function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-[640px] flex-col gap-4 px-5 py-8">
      <h1 className="text-2xl font-bold text-text-primary">{PRIVACY_TITLE}</h1>
      <p className="text-sm text-text-tertiary">{PRIVACY_EFFECTIVE_DATE}</p>
      {PRIVACY_SECTIONS.map((section) => (
        <PrivacySection key={section.title} {...section} />
      ))}
    </main>
  );
}
