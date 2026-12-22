import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp, ListOrdered, SlidersHorizontal } from "lucide-react";
import "./choice-menu.css";

type Option = { value: string; label: string; count?: number };

export function ChoiceMenu({
  label,
  value,
  options,
  onChange,
  disabled = false,
  variant,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  disabled?: boolean;
  variant: "category" | "entry";
}) {
  const entry = variant === "entry";
  const current = options.find((option) => option.value === value);
  const caption = entry ? current?.label : value === "all" || !current ? "Category" : current.label;
  return (
    <Select.Root value={value} onValueChange={onChange} disabled={disabled}>
      <Select.Trigger
        className={
          "choice-trigger " + (entry ? "entry-trigger" : value.startsWith("tag:") ? "selected" : "")
        }
        aria-label={label}
      >
        {entry ? <ListOrdered aria-hidden /> : <SlidersHorizontal aria-hidden />}
        <Select.Value placeholder="Category">{caption}</Select.Value>
        <Select.Icon asChild>
          <ChevronDown className="choice-arrow" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className={"choice-menu " + variant}
          position="popper"
          align={entry ? "start" : "end"}
          sideOffset={8}
          collisionPadding={12}
          data-lenis-prevent=""
        >
          <Select.ScrollUpButton className="choice-scroll">
            <ChevronUp size={16} />
          </Select.ScrollUpButton>
          <Select.Viewport>
            {options.map((option, index) => (
              <Select.Item
                className="choice-item"
                key={option.value}
                value={option.value}
                textValue={option.label}
              >
                {entry && (
                  <span className="choice-number" aria-hidden>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
                <Select.ItemText>{option.label}</Select.ItemText>
                {option.count !== undefined && (
                  <span className="choice-count" aria-hidden>
                    {option.count}
                  </span>
                )}
                <span className="choice-mark">
                  <Select.ItemIndicator>
                    <Check size={16} strokeWidth={2.5} />
                  </Select.ItemIndicator>
                </span>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className="choice-scroll">
            <ChevronDown size={16} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
