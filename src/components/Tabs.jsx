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

export function Tab({ value, children }) {
  const { id, activeValue, setActiveValue } = useTabs();

  return (
    <button
      type="button"
      className="tab"
      role="tab"
      id={`${id}-tab-${value}`}
      aria-controls={`${id}-panel-${value}`}
      aria-selected={value === activeValue}
      onClick={() => setActiveValue(value)}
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
    >
      {isActive && children}
    </div>
  );
}
