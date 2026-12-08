import { useEffect, useState } from 'react';
import { useAppSelector } from './redux';
import { getFamilyElderlies } from '../api/family';
import { useGetElderliesQuery } from '../store/api/apiSlice';
import type { ElderlySummary } from '../types/eldercare';
import { getPrimaryRole, ROLES } from '../utils/roles';

export interface ElderlyOption {
  id: number;
  fullName: string;
  code?: string;
}

/**
 * Danh sách người cao tuổi phù hợp với vai trò:
 * - FAMILY / ELDERLY: dùng /api/v1/family/elderlies
 * - Các vai trò quản trị/chăm sóc còn lại: dùng /api/elderly
 */
export function useElderlyOptions() {
  const user = useAppSelector((s) => s.auth.user);
  const role = getPrimaryRole(user);
  const isFamily = role === ROLES.FAMILY || role === ROLES.ELDERLY;

  const { data, isLoading } = useGetElderliesQuery({ page: 0, size: 50 }, { skip: isFamily });
  const [familyList, setFamilyList] = useState<ElderlySummary[]>([]);
  const [familyLoading, setFamilyLoading] = useState(false);

  useEffect(() => {
    if (!isFamily) return;
    let cancelled = false;
    setFamilyLoading(true);
    getFamilyElderlies({ page: 0, size: 50 })
      .then((res) => {
        if (!cancelled) setFamilyList(res.content ?? []);
      })
      .catch(() => {
        if (!cancelled) setFamilyList([]);
      })
      .finally(() => {
        if (!cancelled) setFamilyLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isFamily]);

  const elderlies: ElderlyOption[] = isFamily
    ? familyList.map((e) => ({ id: e.id, fullName: e.fullName, code: e.code }))
    : (data?.data?.content ?? []).map((e) => ({ id: e.id, fullName: e.fullName, code: e.code }));

  return { elderlies, isFamily, loading: isFamily ? familyLoading : isLoading };
}
