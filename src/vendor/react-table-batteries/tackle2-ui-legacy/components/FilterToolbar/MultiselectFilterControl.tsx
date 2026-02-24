import React from 'react';
import {
  Badge,
  MenuToggle,
  MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  ToolbarFilter
} from '@patternfly/react-core';
import {
  FilterCategory,
  FilterValue,
  MultiselectFilterCategory
} from './FilterToolbar';

export interface MultiselectFilterControlProps<TItem, TFilterCategoryKey extends string> {
  category: MultiselectFilterCategory<TItem, TFilterCategoryKey>;
  filterValue: FilterValue;
  setFilterValue: (newValue: FilterValue) => void;
  showToolbarItem: boolean;
  isDisabled?: boolean;
}

export const MultiselectFilterControl = <TItem, TFilterCategoryKey extends string>({
  category,
  filterValue,
  setFilterValue,
  showToolbarItem,
  isDisabled = false
}: React.PropsWithChildren<
  MultiselectFilterControlProps<TItem, TFilterCategoryKey>
>): JSX.Element | null => {
  const [isOpen, setIsOpen] = React.useState(false);

  const options = category.selectOptions || [];

  const getOptionKeyFromOptionValue = (optionValue: string) =>
    options.find(option => option.value === optionValue)?.key;

  const getOptionValueFromOptionKey = (optionKey: string) =>
    options.find(option => option.key === optionKey)?.value;

  const getOptionLabelFromOptionKey = (optionKey: string) =>
    options.find(option => option.key === optionKey)?.value || optionKey;

  const selections = filterValue?.map(key => getOptionValueFromOptionKey(key)).filter(Boolean) || [];

  const chips = filterValue?.map(key => {
    const value = getOptionLabelFromOptionKey(key);
    return { key, node: value };
  }) || [];

  const onSelect = (_event: React.MouseEvent | undefined, value: string | number | undefined) => {
    const optionKey = getOptionKeyFromOptionValue(String(value));
    if (!optionKey) return;

    const newFilterValue = filterValue ? [...filterValue] : [];
    if (newFilterValue.includes(optionKey)) {
      setFilterValue(newFilterValue.filter(v => v !== optionKey));
    } else {
      setFilterValue([...newFilterValue, optionKey]);
    }
  };

  const toggle = (toggleRef: React.Ref<MenuToggleElement>) => (
    <MenuToggle
      ref={toggleRef}
      onClick={() => setIsOpen(!isOpen)}
      isExpanded={isOpen}
      isDisabled={isDisabled}
      style={{ width: '100%' } as React.CSSProperties}
    >
      {category.title}
      {filterValue && filterValue.length > 0 && <Badge isRead>{filterValue.length}</Badge>}
    </MenuToggle>
  );

  return (
    <ToolbarFilter
      labels={chips.map(c => ({ key: c.key, node: c.node }))}
      deleteLabel={(_category, chip) => {
        const chipKey = typeof chip === 'string' ? chip : chip.key;
        setFilterValue(filterValue?.filter(v => v !== chipKey) || []);
      }}
      deleteLabelGroup={() => setFilterValue([])}
      categoryName={category.title}
      showToolbarItem={showToolbarItem}
    >
      <Select
        role="menu"
        isOpen={isOpen}
        onSelect={onSelect}
        onOpenChange={setIsOpen}
        toggle={toggle}
        isScrollable
      >
        <SelectList>
          {options.map(option => (
            <SelectOption
              key={option.key}
              value={option.value}
              hasCheckbox
              isSelected={selections.includes(option.value)}
            >
              {option.value}
            </SelectOption>
          ))}
        </SelectList>
      </Select>
    </ToolbarFilter>
  );
};
