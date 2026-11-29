import { supabase } from '../utils/supabase.js';

// 50 $TGM = 0.05 USD (1 USD = 1,000 $TGM)
const MIN_REFERRAL_TGM = 50;
const MIN_REFERRAL_USD = MIN_REFERRAL_TGM / 1000;
 
export async function handlePublicDataActions(action, targetId, reqBody) {
    if (action === 'get-global-stats') {
      const [{ count: totalUsers }, { data: withdrawals }, { data: deposits }, { data: statsRow }] = await Promise.all([
          supabase.from('users').select('id', { count: 'exact', head: true }),
          supabase.from('withdrawals').select('amount').eq('status', 'completed'),
          supabase.from('users').select('deposit_balance'),
          supabase.from('platform_stats').select('total_global_clicks').eq('id', 1).maybeSingle()
      ]);

      const totalWithdrawnUsdt = withdrawals ? withdrawals.reduce((sum, w) => sum + Number(w.amount), 0) : 0;
      const totalDepositedUsdt = deposits ? deposits.reduce((sum, u) => sum + Number(u.deposit_balance), 0) : 0;
      const daysOnline = Math.max(1, Math.floor((Date.now() - new Date("2026-10-25T00:00:00Z").getTime()) / 86400000));

      return { 
          status: 200, 
          body: { 
              success: true, 
              stats: { 
                  users: totalUsers || 0, 
                  withdrawn: Math.floor(totalWithdrawnUsdt * 1000), 
                  deposited: Math.floor(totalDepositedUsdt * 1000), 
                  globalClicks: statsRow?.total_global_clicks || 0, 
                  daysOnline 
              } 
          } 
      };
    }

    if (action === 'get-leaderboard') {
      let completedRanking = [];

      const { data: allTasksDone } = await supabase.from('user_completed_tasks').select('user_id').limit(5000);
      if (allTasksDone && allTasksDone.length > 0) {
        const taskCounts = {};
        for (const t of allTasksDone) taskCounts[t.user_id] = (taskCounts[t.user_id] || 0) + 1;
        const sortedUsers = Object.entries(taskCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

        const userIds = sortedUsers.map(([uid]) => uid);
        const { data: usersFound } = await supabase.from('users').select('id, username').in('id', userIds);
        const userMap = new Map((usersFound || []).map(u => [String(u.id), u.username]));

        completedRanking = sortedUsers.map(([uid, count]) => ({
          id: uid,
          username: userMap.get(String(uid)) || 'Usuario',
          score: count
        }));
      }

      let topReferrers = [];
      const { data: tr } = await supabase.from('users').select('id, username').order('referral_earnings', { ascending: false }).limit(10);
      if (tr && tr.length > 0) {
        for (const u of tr) {
          const { count: activosCount } = await supabase
            .from('users')
            .select('id', { count: 'exact', head: true })
            .eq('referred_by', u.id)
            .gte('total_earnings', MIN_REFERRAL_USD);
          topReferrers.push({ id: u.id, username: u.username || 'Usuario', score: activosCount || 0 });
        }
        topReferrers.sort((a, b) => b.score - a.score);
      }

      let pastEventsPublic = [];
      const { data: allEventsData } = await supabase.from('events').select('*').order('end_date', { ascending: false });
      const pastEventsData = (allEventsData || []).filter(ev => ev.status === 'completed' || (ev.status === 'active' && new Date(ev.end_date).getTime() <= Date.now())).slice(0, 5);

      for (const ev of pastEventsData) {
        const { data: participants } = await supabase.from('event_participants').select('user_id, score').eq('event_id', ev.id).order('score', { ascending: false }).limit(3);
        const winners = [];
        if (participants && participants.length > 0) {
          const pUserIds = participants.map(p => p.user_id);
          const { data: pUsers } = await supabase.from('users').select('id, username').in('id', pUserIds);
          const pMap = new Map((pUsers || []).map(u => [String(u.id), u.username]));

          for (const p of participants) {
            winners.push({ userId: p.user_id, username: pMap.get(String(p.user_id)) || 'Usuario', score: p.score });
          }
        }
        pastEventsPublic.push({ ...ev, winners });
      }

      return { status: 200, body: { success: true, topTasks: completedRanking, topReferrals: topReferrers, pastEvents: pastEventsPublic } };
    }

    if (action === 'get-active-event') {
      const { data: activeRows, error: evErr } = await supabase
        .from('events')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1);

      if (evErr) {
        console.error('Error consultando evento activo:', evErr.message);
        return { status: 200, body: { success: true, activeEvent: null, leaderboard: [] } };
      }

      const activeEvent = activeRows?.[0] || null;
      if (!activeEvent) return { status: 200, body: { success: true, activeEvent: null, leaderboard: [] } };

      if (Date.now() >= new Date(activeEvent.end_date).getTime()) {
        await supabase.from('events').update({ status: 'completed' }).eq('id', activeEvent.id);
        return { status: 200, body: { success: true, activeEvent: null, leaderboard: [] } };
      }

      const { data: participants } = await supabase
        .from('event_participants')
        .select('user_id, score')
        .eq('event_id', activeEvent.id)
        .order('score', { ascending: false })
        .limit(10);

      const leaderboard = [];
      if (participants && participants.length > 0) {
        const pIds = participants.map(p => p.user_id);
        const { data: pUsrs } = await supabase.from('users').select('id, username').in('id', pIds);
        const usMap = new Map((pUsrs || []).map(u => [String(u.id), u.username]));

        for (const p of participants) {
          leaderboard.push({ userId: p.user_id, username: usMap.get(String(p.user_id)) || 'Usuario', score: p.score });
        }
      }
      return { status: 200, body: { success: true, activeEvent, leaderboard } };
    }

    if (action === 'get-history') {
      const { data: history } = await supabase.from('history_logs').select('*').eq('user_id', targetId).order('created_at', { ascending: false }).limit(100); 
      return { status: 200, body: { success: true, history: history || [] } };
    }

    if (action === 'get-referrals') {
      const [{ data: lv1 }, { data: dbUser }, { data: config }] = await Promise.all([
          supabase.from('users').select('*').eq('referred_by', targetId),
          supabase.from('users').select('referral_earnings').eq('id', targetId).maybeSingle(),
          supabase.from('system_settings').select('ref_percent, ref_bonus_gemas').eq('id', 1).maybeSingle()
      ]);

      return { 
          status: 200, 
          body: { 
              success: true, 
              referrals: lv1 || [], 
              earnings: dbUser?.referral_earnings || 0,
              sys_percent: config?.ref_percent || 20,
              sys_bonus: config?.ref_bonus_gemas || 5
          } 
      };
    }

    return null;
}
