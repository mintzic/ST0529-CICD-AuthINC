import React, { useState, createContext, useContext, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Transition } from "@headlessui/react";

const DropdownContext = createContext({
  open: false,
  setOpen: () => {},
  toggleOpen: () => {},
});

const useDropdown = () => {
  const context = useContext(DropdownContext);
  if (context === undefined) {
    throw new Error("useDropdown must be used within a Dropdown component");
  }
  return context;
};

const Dropdown = ({ as: Component = "div", children, className }) => {
  const [open, setOpen] = useState(false);
  const toggleOpen = useCallback(() => setOpen((prev) => !prev), []);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        if (open) {
          setOpen(false);
        }
      }
    };

    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [open]);

  return (
    <DropdownContext.Provider value={{ open, setOpen, toggleOpen }}>
      <Component ref={dropdownRef} className={`dropdown ${className}`}>
        {children}
      </Component>
    </DropdownContext.Provider>
  );
};

const Trigger = ({ type, children, className, id }) => {
  const { open, toggleOpen } = useDropdown();

  const getClassNameButton = className
    ? className
    : "bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded";
  const getClassNameLink = className
    ? className
    : "transition-all duration-200 ease-linear bg-white border-dashed dropdown-toggle text-custom-500 btn border-custom-500 hover:text-custom-500 hover:bg-custom-50 hover:border-custom-600 focus:text-custom-600 focus:bg-custom-50 focus:border-custom-600 active:text-custom-600 active:bg-custom-50 active:border-custom-600 dark:focus:ring-custom-400/20 dark:bg-custom-400/20 ";

  return (
    <>
      {type === "a" ? (
        <Link
          id={id}
          to="/#"
          onClick={(e) => {
            e.preventDefault();
            toggleOpen();
          }}
          className={getClassNameLink + (open ? "show" : "")}
        >
          {children}
        </Link>
      ) : (
        <button id={id} onClick={toggleOpen} className={getClassNameButton}>
          {children}
        </button>
      )}
    </>
  );
};

const Content = ({ as: Component = "div", className, children, placement = "bottom-start" }) => {
  const { open, setOpen } = useDropdown();

  const getClassName =
    className ||
    "absolute z-50 py-2 mt-1 text-left list-none bg-white rounded-md shadow-md dropdown-menu min-w-max dark:bg-zink-400";

  const dropdownElementRef = useRef(null);

  const isRtl = document.getElementsByTagName("html")[0].getAttribute("dir");

  const getDropdownStyle = () => {
    if (open && dropdownElementRef.current) {
      const dropdownElement = dropdownElementRef.current;
      dropdownElement.style.position = "absolute";

      switch (placement) {
        case "right-end":
          isRtl === "rtl"
            ? (dropdownElement.style.inset = "0px auto auto 0px")
            : (dropdownElement.style.inset = "0px 0px auto auto");
          dropdownElement.style.transform = "translate(0px, 54px)";
          break;
        case "start-end":
          dropdownElement.style.inset = "0px auto auto 0px";
          dropdownElement.style.transform = "translate(0px, 20px)";
          break;
        case "top-end":
          dropdownElement.style.inset = "auto 0px 0px auto";
          dropdownElement.style.transform = "translate(-58px, -30px)";
          break;
        case "bottom-start":
        case "bottom-end":
          dropdownElement.style.inset = "0px 0px auto auto";
          dropdownElement.style.transform = "translate(0px, 54px)";
          break;
        case "top-start":
          dropdownElement.style.inset = "auto auto 0px 0px";
          dropdownElement.style.transform = "translate(0px, -95px)";
          break;
        default:
          dropdownElement.style.inset = "0px 0px auto auto";
          dropdownElement.style.transform = "translate(0px, 54px)";
      }

      dropdownElement.style.margin = "0px";
    }
    return {};
  };

  return (
    <Transition as={React.Fragment} show={open}>
      {(status) => (
        <Component
          ref={dropdownElementRef}
          onClick={() => setOpen(false)}
          className={`${getClassName} ${status === "entered" ? "transition-all" : ""}`}
          style={getDropdownStyle()}
        >
          {children}
        </Component>
      )}
    </Transition>
  );
};

Dropdown.Trigger = Trigger;
Dropdown.Content = Content;

export { Dropdown };
