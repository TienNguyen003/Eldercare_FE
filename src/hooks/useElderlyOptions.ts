import { useEffect, useState } from 'react';
import { useAppSelector } from './redux';
import { getFamilyElderlies } from '../api/family';
import { useGetElderliesQuery } from '../store/api/apiSlice';
import type { ElderlySummary } from '../types/eldercare';

export interface ElderlyOption {
  id: number;
  fullName: string;
  code?: string;
}

/**
 * Danh sách người cao tuổi phù hợp với vai trò:
 * - ADMIN / CAREGIVER: dùng danh sách quản lý /api/elderly
 * - Gia đình: dùng /api/v1/family/elderlies
 */
export function useElderlyOptions() {
  const user = useAppSelector((s) => s.auth.user);
  const roleNames = user?.roles?.map((r) => r.name) ?? [];
  const isFamily = roleNames.length > 0 && !roleNames.includes('ADMIN') && !roleNames.includes('CAREGIVER');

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
