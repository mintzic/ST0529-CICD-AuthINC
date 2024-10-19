import { useEffect, useState } from "react";
import { Dropdown } from "./Components/Dropdown";
import { get } from "lodash";

// i18n
import i18n from "../i18n";
import languages from "./languages";

const LanguageDropdown = () => {
  const [selectedLang, setSelectedLang] = useState("");

  useEffect(() => {
    const currentLanguage = localStorage.getItem("I18N_LANGUAGE");
    setSelectedLang(currentLanguage || "en"); // Fallback to 'en' if no language is set
  }, []);

  const changeLanguageAction = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("I18N_LANGUAGE", lang);
    setSelectedLang(lang);
  };

  return (
    <Dropdown>
      <Dropdown.Trigger
        type="button"
        className="inline-flex justify-center items-center p-0 text-topbar-item transition-all size-[37.5px] duration-200 ease-linear bg-topbar rounded-md dropdown-toggle btn hover:bg-topbar-item-bg-hover hover:text-topbar-item-hover group-data-[topbar=dark]:bg-topbar-dark group-data-[topbar=dark]:hover:bg-topbar-item-bg-hover-dark group-data-[topbar=dark]:hover:text-topbar-item-hover-dark group-data-[topbar=brand]:bg-topbar-brand group-data-[topbar=brand]:hover:bg-topbar-item-bg-hover-brand group-data-[topbar=brand]:hover:text-topbar-item-hover-brand group-data-[topbar=dark]:dark:bg-zink-700 group-data-[topbar=dark]:dark:hover:bg-zink-600 group-data-[topbar=dark]:dark:text-zink-500 group-data-[topbar=dark]:dark:hover:text-zink-50"
        id="flagsDropdown"
      >
        <img src={get(languages, `${selectedLang}.flag`)} alt="header-lang-img" className="h-5 rounded-sm" />
      </Dropdown.Trigger>
      <Dropdown.Content
        placement="right-end"
        className="absolute z-50 p-4 ltr:text-left rtl:text-right bg-white rounded-md shadow-md dropdown-menu min-w-[10rem] flex flex-col gap-4 dark:bg-zink-600"
        aria-labelledby="flagsDropdown"
      >
        {Object.keys(languages).map((lang) => (
          <button
            className={`flex items-center gap-3 group/items language ${selectedLang === lang ? "active" : "none"}`}
            onClick={() => changeLanguageAction(lang)}
            key={lang}
          >
            <img src={get(languages, `${lang}.flag`)} alt="" className="object-cover h-4 rounded-full" />
            <h6 className="transition-all duration-200 ease-linear font-15medium text-slate-600 dark:text-zink-200 group-hover/items:text-custom-500">
              {get(languages, `${lang}.label`)}
            </h6>
          </button>
        ))}
      </Dropdown.Content>
    </Dropdown>
  );
};

export default LanguageDropdown;
