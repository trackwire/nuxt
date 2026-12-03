import type { Script, ScriptLoader } from '@trackwire/core';
import { useScript, useScriptTriggerConsent } from '#imports';

type ScriptInput = Parameters<typeof useScript>[0];

export class NuxtScriptLoader implements ScriptLoader {
  load({ key, src, attributes, beforeLoad, onLoad }: Script, trigger?: Promise<void>): void {
    const script = useScript({ key, src, ...attributes } as ScriptInput, {
      beforeInit: beforeLoad,
      trigger: trigger ? useScriptTriggerConsent({ consent: trigger }) : undefined,
    });

    if (onLoad) script.onLoaded(() => onLoad());
  }
}
