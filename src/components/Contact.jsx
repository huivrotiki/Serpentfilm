import { useSettings } from '../contexts/SettingsContext';

export default function Contact() {
  const { settings } = useSettings();
  return (
    <section className="contact" id="contact">
      <div className="rv vis">
        <a href={settings.instagramUrl} target="_blank" rel="noopener" id="cL">
          Instagram →
        </a>
      </div>
    </section>
  );
}
