import { useState } from 'react';
import { Settings } from 'lucide-react';

const SOCIAL_CHANNELS = [
  { name: 'Instagram', handle: '@sparesout.oem' },
  { name: 'X / Twitter', handle: '@sparesout' },
  { name: 'YouTube', handle: 'SPARES OUT Garage' },
  { name: 'LinkedIn', handle: 'SPARES OUT Inc.' },
];

export function Footer() {
  const [activeNotice, setActiveNotice] = useState<string | null>(null);

  const handleSocialClick = (name: string, handle: string) => {
    setActiveNotice(`${name}: ${handle} — Follow for fitment guides and OEM stock updates.`);
    setTimeout(() => {
      setActiveNotice((curr) =>
        curr && curr.startsWith(name) ? null : curr,
      );
    }, 3200);
  };

  return (
    <footer id="contact" className="bg-light-primary text-light-on-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 border-b border-light-primary-container">
        <div className="md:col-span-5 flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-sm bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Settings className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-headline text-[18px] leading-[24px] font-semibold text-light-on-primary">
              SPARES OUT
            </span>
          </div>
          <p className="text-[14px] leading-[21px] text-light-on-primary-container max-w-sm">
            Modern automotive spare parts marketplace connecting car, bike, and scooter owners with verified OEM stockists.
          </p>
        </div>

        <div className="md:col-span-4 flex flex-col gap-2">
          <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-primary">
            Contact
          </h3>
          <a
            href="mailto:support@sparesout.com"
            className="font-mono text-[12px] leading-[16px] text-light-on-primary-container hover:text-light-secondary-container transition-colors duration-150 w-fit"
          >
            support@sparesout.com
          </a>
          <a
            href="tel:+18005550148"
            className="font-mono text-[12px] leading-[16px] text-light-on-primary-container hover:text-light-secondary-container tabular-nums transition-colors duration-150 w-fit"
          >
            +1 (800) 555-0148
          </a>
          <span className="text-[12px] leading-[18px] text-light-on-primary-container">
            742 Industrial Blvd, Suite 4, Oakland, CA
          </span>
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <h3 className="text-[16px] leading-[22px] font-semibold text-light-on-primary">
            Social
          </h3>
          <div className="flex flex-wrap md:flex-col gap-4 md:gap-1.5">
            {SOCIAL_CHANNELS.map((channel) => (
              <button
                key={channel.name}
                type="button"
                onClick={() => handleSocialClick(channel.name, channel.handle)}
                className="text-left text-[12px] leading-[16px] font-medium text-light-on-primary-container hover:text-light-secondary-container transition-colors duration-150 w-fit cursor-pointer"
              >
                {channel.name}
              </button>
            ))}
          </div>
          {activeNotice && (
            <p role="status" className="text-[12px] text-light-secondary-container pt-1">
              {activeNotice}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-light-on-primary-container">
        <span className="text-[12px] leading-[18px]">
          © 2026 SPARES OUT Inc. All rights reserved.
        </span>
        <span className="font-mono text-[12px] leading-[16px]">
          OEM Fitment Verified
        </span>
      </div>
    </footer>
  );
}
