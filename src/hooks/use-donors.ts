import { useCallback, useEffect, useRef, useState } from "react";
import Toast from "react-native-toast-message";
import { $api } from "../../services/api-client";
import { setDonors } from "../../stores/donors.slice";
import { useAppDispatch, useAppSelector } from "../../stores/hooks";
import { Donor } from "../../types/donor";
import { hasMorePages, listFromResponse } from "../utils/api-lists";
import { getErrorMessage } from "../../utils/lib";

const PAGE_SIZE = 20;

type DonorFilters = {
  bloodType?: string;
  search?: string;
  /** Home keeps the shared list. Filtered screens keep their own copy. */
  syncStore?: boolean;
};

function donorsFromResponse(body: unknown): Donor[] {
  const rows = listFromResponse(body);
  if (rows.length) return rows as Donor[];
  const data = (body as { data?: unknown })?.data;
  return Array.isArray(data) ? (data as Donor[]) : [];
}

function uniqueDonors(rows: Donor[]): Donor[] {
  const seen = new Set<string>();
  return rows.filter((donor) => {
    if (seen.has(donor.id)) return false;
    seen.add(donor.id);
    return true;
  });
}

export const useDonors = (filters: DonorFilters = {}) => {
  const { bloodType, search, syncStore = true } = filters;
  const requestKey = `${bloodType ?? ""}:${search ?? ""}:${syncStore}`;
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [page, setPage] = useState(1);
  const [localDonors, setLocalDonors] = useState<Donor[] | null>(null);
  const [activeRequestKey, setActiveRequestKey] = useState(requestKey);
  const loadingMoreRef = useRef(false);
  const dispatch = useAppDispatch();
  const storedDonors = useAppSelector((state) => state.donors.donors);
  const donors = syncStore ? storedDonors : localDonors;
  const donorsRef = useRef(donors);
  useEffect(() => {
    donorsRef.current = donors;
  }, [donors]);

  if (requestKey !== activeRequestKey) {
    setActiveRequestKey(requestKey);
    setLoading(true);
    setHasNextPage(false);
    setPage(1);
  }

  const writeDonors = useCallback(
    (next: Donor[]) => {
      if (syncStore) {
        dispatch(setDonors({ donors: next }));
      } else {
        setLocalDonors(next);
      }
    },
    [dispatch, syncStore],
  );

  const fetchPage = useCallback(
    async (pageNum: number, append: boolean) => {
      const res = await $api.donors.get({
        bloodType: bloodType || undefined,
        search: search || undefined,
        page: pageNum,
        limit: PAGE_SIZE,
      });
      const batch = donorsFromResponse(res);
      const next = append ? [...(donorsRef.current ?? []), ...batch] : batch;
      writeDonors(uniqueDonors(next));
      setPage(pageNum);
      setHasNextPage(hasMorePages(res, batch.length, PAGE_SIZE));
    },
    [bloodType, search, writeDonors],
  );

  const get = useCallback(async () => {
    try {
      setLoading(true);
      await fetchPage(1, false);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(e, "Error occured"),
      });
    } finally {
      setLoading(false);
    }
  }, [fetchPage]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMoreRef.current || !hasNextPage) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      await fetchPage(page + 1, true);
    } catch (e) {
      Toast.show({
        type: "error",
        text1: getErrorMessage(e, "Could not load more donors"),
      });
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [fetchPage, hasNextPage, loading, page]);

  useEffect(() => {
    let cancelled = false;

    void $api.donors
      .get({
        bloodType: bloodType || undefined,
        search: search || undefined,
        page: 1,
        limit: PAGE_SIZE,
      })
      .then((res) => {
        if (cancelled) return;
        const batch = donorsFromResponse(res);
        writeDonors(batch);
        setPage(1);
        setHasNextPage(hasMorePages(res, batch.length, PAGE_SIZE));
      })
      .catch((e) => {
        if (cancelled) return;
        Toast.show({
          type: "error",
          text1: getErrorMessage(e, "Error occured"),
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bloodType, search, writeDonors]);

  return {
    get,
    loadMore,
    loading,
    loadingMore,
    hasNextPage,
    donors,
  };
};
