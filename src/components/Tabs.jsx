import { createContext, useContext, useId, useState } from "react";

const TabsContext = createContext(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error("Tab и Panel должны находиться внутри Tabs");
  }
  return context;
}

export function Tabs({ defaultValue, children }) {
  const id = useId();
  const [activeValue, setActiveValue] = useState(defaultValue);

  return (
    <TabsContext.Provider value={{ id, activeValue, setActiveValue }}>
      {children}
    </TabsContext.Provider>
  );
}

function moveTabFocus(event) {
  const { key, currentTarget, altKey, ctrlKey, metaKey, shiftKey } = event;
  if (altKey || ctrlKey || metaKey || shiftKey) return;
  const isArrow = key === "ArrowLeft" || key === "ArrowRight";
  if (!isArrow && key !== "Home" && key !== "End") return;

  const tabList = currentTarget.closest('[role="tablist"]');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]')).filter(
    (tab) => tab.dataset.tabsId === currentTarget.dataset.tabsId,
  );
  const currentIndex = tabs.indexOf(currentTarget);
  let nextIndex = 0;
  if (key === "End") {
    nextIndex = tabs.length - 1;
  } else if (isArrow) {
    const direction = key === "ArrowLeft" ? -1 : 1;
    nextIndex = (currentIndex + direction + tabs.length) % tabs.length;
  }

  event.preventDefault();
  tabs[nextIndex].focus();
}

export function Tab({ value, children }) {
  const { id, activeValue, setActiveValue } = useTabs();
  const isActive = value === activeValue;
  const activate = () => setActiveValue(value);

  return (
    <button
      type="button"
      className="tab"
      role="tab"
      id={`${id}-tab-${value}`}
      data-tabs-id={id}
      aria-controls={`${id}-panel-${value}`}
      aria-selected={isActive}
      tabIndex={isActive ? 0 : -1}
      onClick={activate}
      onFocus={activate}
      onKeyDown={moveTabFocus}
    >
      {children}
    </button>
  );
}

export function Panel({ value, children }) {
  const { id, activeValue } = useTabs();
  const isActive = value === activeValue;

  return (
    <div
      role="tabpanel"
      id={`${id}-panel-${value}`}
      aria-labelledby={`${id}-tab-${value}`}
      hidden={!isActive}
      tabIndex={0}
    >
      {children}
    </div>
  );
}
