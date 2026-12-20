import { LuScrollText } from 'react-icons/lu';

import { RuleCard } from '@shared/ui/rule-card';
import { NONOGRAM_COPY, NONOGRAM_RULES } from '@views/nonogram/config/copy';

export function NonogramRule() {
  return (
    <RuleCard.Root>
      <RuleCard.Summary>
        <RuleCard.Icon>
          <LuScrollText />
        </RuleCard.Icon>
        <RuleCard.Title>{NONOGRAM_COPY.ruleTitle}</RuleCard.Title>
        <RuleCard.Caption>{NONOGRAM_COPY.ruleCaption}</RuleCard.Caption>
      </RuleCard.Summary>
      <RuleCard.Body>
        <RuleCard.List>
          {NONOGRAM_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </RuleCard.List>
      </RuleCard.Body>
    </RuleCard.Root>
  );
}
