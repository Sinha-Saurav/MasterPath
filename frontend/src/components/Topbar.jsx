import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueries } from "@tanstack/react-query";
import {
  FiMenu,
  FiSearch,
  FiBookOpen,
  FiCornerDownLeft,
  FiX,
} from "react-icons/fi";

import api from "../services/api";
import { AVATARS, DEFAULT_AVATAR_ID } from "../constants/avatars";

export default function Topbar({ onMenuClick }) {
  const navigate = useNavigate();

  const searchRef = useRef(null);
  const inputRef = useRef(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  // Fetch the student's enrolled courses.
  const { data: profile } = useQuery({
    queryKey: ["myProfile"],
    queryFn: async () => {
      const response = await api.get("/me");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const coursesQuery = useQuery({
    queryKey: ["myCourses"],
    queryFn: async () => {
      const { data } = await api.get("/me/courses");
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const courses = coursesQuery.data ?? [];

  // Debounce the search to avoid fetching topics on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 250);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch topics for enrolled courses only when the user searches.
  const topicQueries = useQueries({
    queries: courses.map((course) => ({
      queryKey: ["globalSearchTopics", Number(course.id)],
      queryFn: async () => {
        const { data } = await api.get(
          `/courses/${course.id}/topics`
        );
        return data;
      },
      enabled: Boolean(debouncedSearch) && Boolean(course.id),
      staleTime: 5 * 60 * 1000,
    })),
  });

  const isSearchingTopics = topicQueries.some(
    (query) => query.isLoading
  );

  const hasTopicSearchError = topicQueries.some(
    (query) => query.isError
  );

  // Build categorized search results.
  const { courseResults, topicResults, flatResults } = useMemo(() => {
    const query = debouncedSearch.toLowerCase();

    if (!query) {
      return {
        courseResults: [],
        topicResults: [],
        flatResults: [],
      };
    }

    const matchingCourses = courses
      .filter((course) =>
        (course.name || course.title || "")
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 5)
      .map((course) => ({
        type: "course",
        id: course.id,
        title: course.name || course.title,
        subtitle: "Course",
        courseId: course.id,
      }));

    const matchingTopics = [];

    topicQueries.forEach((topicQuery, index) => {
      const course = courses[index];
      const topics = topicQuery.data ?? [];

      topics.forEach((topic) => {
        if (
          (topic.name || topic.title || "")
            .toLowerCase()
            .includes(query)
        ) {
          matchingTopics.push({
            type: "topic",
            id: topic.id,
            title: topic.name || topic.title,
            subtitle: course?.name || course?.title || "Course topic",
            courseId: course.id,
          });
        }
      });
    });

    const limitedTopics = matchingTopics.slice(0, 7);

    return {
      courseResults: matchingCourses,
      topicResults: limitedTopics,
      flatResults: [...matchingCourses, ...limitedTopics],
    };
  }, [debouncedSearch, courses, topicQueries]);

  // Close the dropdown when clicking outside.
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Keyboard shortcut: "/" or Ctrl/Cmd + K focuses global search.
  useEffect(() => {
    function handleShortcut(event) {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (
        event.key === "/" &&
        !isTyping &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        inputRef.current?.focus();
        setIsSearchOpen(true);
      }

      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        inputRef.current?.focus();
        setIsSearchOpen(true);
      }
    }

    document.addEventListener("keydown", handleShortcut);

    return () => {
      document.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  function openResult(result) {
    setIsSearchOpen(false);
    setSearch("");
    setDebouncedSearch("");
    setActiveIndex(0);
    inputRef.current?.blur();

    if (result.type === "course") {
      navigate(`/courses/${result.courseId}`);
    } else {
      navigate(
        `/courses/${result.courseId}/topics/${result.id}/learn`
      );
    }
  }

  function handleSearchKeyDown(event) {
    if (event.key === "Escape") {
      setIsSearchOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (!isSearchOpen || flatResults.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) =>
        Math.min(current + 1, flatResults.length - 1)
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, 0));
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const selected = flatResults[activeIndex];

      if (selected) openResult(selected);
    }
  }

  const fullName = profile?.full_name || "Student";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const role = profile?.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : "Learner";

  const avatarId = profile?.avatar_id || DEFAULT_AVATAR_ID;

  const currentAvatar =
    AVATARS.find((avatar) => avatar.id === avatarId) || AVATARS[0];

  const showDropdown =
    isSearchOpen && search.trim().length > 0;

  let resultIndex = 0;

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted hover:bg-brand-wash md:hidden"
        >
          <FiMenu size={22} />
        </button>

        {/* Global Search */}
        <div
          ref={searchRef}
          className="relative w-full max-w-[420px]"
        >
          <FiSearch
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
          />

          <input
            ref={inputRef}
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setActiveIndex(0);
            }}
            onFocus={() => setIsSearchOpen(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search courses, topics..."
            aria-label="Search courses and topics"
            aria-expanded={showDropdown}
            aria-controls="global-search-results"
            autoComplete="off"
            className="h-11 w-full rounded-xl border border-border bg-app pl-10 pr-16 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-focus/50"
          />

          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setDebouncedSearch("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-brand-wash hover:text-foreground"
            >
              <FiX size={15} />
            </button>
          ) : (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted">
              /
            </span>
          )}

          {showDropdown && (
            <div
              id="global-search-results"
              className="absolute left-0 right-0 top-[calc(100%+10px)] z-50 max-h-[420px] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-xl"
            >
              {debouncedSearch.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted">
                  Searching...
                </p>
              ) : (
                <>
                  {/* Course results */}
                  {courseResults.length > 0 && (
                    <div className="mb-2">
                      <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted">
                        Courses
                      </p>

                      {courseResults.map((result) => {
                        const currentIndex = resultIndex++;

                        return (
                          <button
                            key={`course-${result.id}`}
                            type="button"
                            onClick={() => openResult(result)}
                            onMouseEnter={() =>
                              setActiveIndex(currentIndex)
                            }
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                              activeIndex === currentIndex
                                ? "bg-brand-wash"
                                : "hover:bg-app"
                            }`}
                          >
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand">
                              <FiBookOpen size={17} />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-foreground">
                                {result.title}
                              </span>
                              <span className="text-[11px] text-muted">
                                Course
                              </span>
                            </span>

                            {activeIndex === currentIndex && (
                              <FiCornerDownLeft
                                size={14}
                                className="shrink-0 text-brand"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Topic results */}
                  {topicResults.length > 0 && (
                    <div>
                      <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-muted">
                        Topics
                      </p>

                      {topicResults.map((result) => {
                        const currentIndex = resultIndex++;

                        return (
                          <button
                            key={`topic-${result.courseId}-${result.id}`}
                            type="button"
                            onClick={() => openResult(result)}
                            onMouseEnter={() =>
                              setActiveIndex(currentIndex)
                            }
                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                              activeIndex === currentIndex
                                ? "bg-brand-wash"
                                : "hover:bg-app"
                            }`}
                          >
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-app text-muted">
                              <FiBookOpen size={17} />
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-foreground">
                                {result.title}
                              </span>
                              <span className="block truncate text-[11px] text-muted">
                                {result.subtitle}
                              </span>
                            </span>

                            {activeIndex === currentIndex && (
                              <FiCornerDownLeft
                                size={14}
                                className="shrink-0 text-brand"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Loading / empty states */}
                  {isSearchingTopics &&
                    courseResults.length === 0 &&
                    topicResults.length === 0 && (
                      <p className="px-3 py-4 text-center text-xs text-muted">
                        Searching your courses and topics...
                      </p>
                    )}

                  {!isSearchingTopics &&
                    flatResults.length === 0 && (
                      <div className="px-3 py-6 text-center">
                        <FiSearch
                          size={20}
                          className="mx-auto mb-2 text-muted"
                        />
                        <p className="text-sm font-medium text-foreground">
                          No results found
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Try searching with another keyword.
                        </p>
                        {hasTopicSearchError && (
                          <p className="mt-2 text-[11px] text-error">
                            Some topics could not be loaded.
                          </p>
                        )}
                      </div>
                    )}

                  {flatResults.length > 0 && (
                    <div className="mt-2 flex items-center justify-between border-t border-border px-3 pt-2">
                      <span className="text-[10px] text-muted">
                        Navigate with ↑ ↓
                      </span>
                      <span className="text-[10px] text-muted">
                        Enter to open · Esc to close
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => navigate("/settings")}
          aria-label="Open profile"
          className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-brand-wash sm:gap-3"
        >
          <div className="h-9 w-9 overflow-hidden rounded-xl bg-brand-soft">
            <img
              src={currentAvatar.src}
              alt="Profile avatar"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="hidden text-left sm:block">
            <p className="max-w-[140px] truncate text-xs font-semibold text-foreground">
              {fullName}
            </p>
            <p className="text-[11px] text-muted">{role}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
