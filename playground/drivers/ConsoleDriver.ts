import { TrackingEvent } from '@trackwire/core';
import type { EventRegistrar, TrackingDriver } from '@trackwire/core';

declare module '@trackwire/core' {
  interface TrackingDriverConfigs {
    console: object
  }
}

export class ConsoleDriver implements TrackingDriver {
  static readonly driver = 'console';

  readonly category = 'necessary';

  static create(): ConsoleDriver {
    return new ConsoleDriver();
  }

  boot(): void {}

  subscribe(events: EventRegistrar): void {
    events.listen(TrackingEvent, event => console.info('[playground]', event.label, event.data));
  }
}
