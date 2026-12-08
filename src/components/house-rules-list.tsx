import { houseRules } from "@/content/house-rules";

export function HouseRulesList() {
  return (
    <ol className="flex list-decimal flex-col gap-3.5 pl-6 text-[15px] leading-[1.7] text-cream-2">
      {houseRules.map((rule) => (
        <li key={rule.title}><strong className="text-cream">{rule.title}.</strong> {rule.text}</li>
      ))}
    </ol>
  );
}
