"use client";

import { useCallback, useEffect, useState } from 'react';
import { listSchemas } from './api';

/** The saved surveys. `files` is null while loading. */
export function useSchemas() {
  const [files, setFiles] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(
    () =>
      listSchemas().then(
        (list) => {
          setFiles(list);
          setFailed(false);
        },
        () => {
          setFiles([]);
          setFailed(true);
        },
      ),
    [],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { files, failed, reload };
}
