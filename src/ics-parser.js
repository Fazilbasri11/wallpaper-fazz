(() => {
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function unescapeIcs(str) {
    return String(str || '')
      .replace(/\\n/gi, ' ')
      .replace(/\\,/g, ',')
      .replace(/\\;/g, ';')
      .replace(/\\\\/g, '\\')
      .trim();
  }

  function parseIcsDate(rawValue) {
    if (!rawValue) return null;
    const val = rawValue.trim();

    if (/^\d{8}$/.test(val)) {
      const y = Number(val.slice(0, 4));
      const m = Number(val.slice(4, 6)) - 1;
      const d = Number(val.slice(6, 8));
      return { date: new Date(y, m, d), allDay: true };
    }

    const match = val.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
    if (!match) return null;

    const [, y, m, d, hh, mm, ss, isUtc] = match;
    const date = isUtc
      ? new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss)))
      : new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss));

    return { date, allDay: false };
  }

  function parseRrule(rruleText) {
    const out = {};
    for (const part of String(rruleText || '').split(';')) {
      const [k, v] = part.split('=');
      if (k && v) out[k.trim().toUpperCase()] = v.trim().toUpperCase();
    }
    return out;
  }

  function parseIcsEvents(icsText, rangeStart, rangeEnd) {
    const unfolded = String(icsText || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
    const lines = unfolded.split(/\r?\n/);

    const rawEvents = [];
    let current = null;

    for (const line of lines) {
      if (line === 'BEGIN:VEVENT') {
        current = {};
      } else if (line === 'END:VEVENT') {
        if (current && current.dtstart && current.status !== 'CANCELLED') {
          rawEvents.push(current);
        }
        current = null;
      } else if (current) {
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) continue;
        const propPart = line.slice(0, colonIdx);
        const value = line.slice(colonIdx + 1);
        const propName = propPart.split(';')[0].toUpperCase();

        if (propName === 'SUMMARY') current.summary = unescapeIcs(value);
        else if (propName === 'DTSTART') current.dtstart = parseIcsDate(value);
        else if (propName === 'RRULE') current.rrule = parseRrule(value);
        else if (propName === 'UID') current.uid = value.trim();
        else if (propName === 'STATUS') current.status = value.trim().toUpperCase();
      }
    }

    const results = [];
    const minMs = rangeStart.getTime();
    const maxMs = rangeEnd.getTime();

    for (const ev of rawEvents) {
      const start = ev.dtstart.date;
      const allDay = ev.dtstart.allDay;
      const timeStr = allDay ? 'Seharian' : `${pad2(start.getHours())}:${pad2(start.getMinutes())}`;
      const title = ev.summary || '(Tanpa judul)';

      if (!ev.rrule || !ev.rrule.FREQ) {
        const t = start.getTime();
        if (t >= minMs && t <= maxMs) {
          results.push({
            id: `${ev.uid || title}-${toDateKey(start)}`,
            dateKey: toDateKey(start),
            time: timeStr,
            title,
            source: 'google',
          });
        }
        continue;
      }

      // Expand basic recurring rules within the visible window
      const freq = ev.rrule.FREQ;
      const interval = Math.max(1, Number(ev.rrule.INTERVAL) || 1);
      const maxCount = Math.min(200, Number(ev.rrule.COUNT) || 200);
      const untilParsed = ev.rrule.UNTIL ? parseIcsDate(ev.rrule.UNTIL) : null;
      const untilMs = untilParsed ? untilParsed.date.getTime() : maxMs;
      const effectiveEnd = Math.min(maxMs, untilMs);

      const cursor = new Date(start.getTime());
      let count = 0;

      while (cursor.getTime() <= effectiveEnd && count < maxCount) {
        if (cursor.getTime() >= minMs) {
          results.push({
            id: `${ev.uid || title}-${toDateKey(cursor)}-${count}`,
            dateKey: toDateKey(cursor),
            time: timeStr,
            title,
            source: 'google',
          });
        }
        count += 1;
        if (freq === 'DAILY') cursor.setDate(cursor.getDate() + interval);
        else if (freq === 'WEEKLY') cursor.setDate(cursor.getDate() + 7 * interval);
        else if (freq === 'MONTHLY') cursor.setMonth(cursor.getMonth() + interval);
        else if (freq === 'YEARLY') cursor.setFullYear(cursor.getFullYear() + interval);
        else break;
      }
    }

    return results;
  }

  function mapGoogleApiEvents(items) {
    if (!Array.isArray(items)) return [];
    const mapped = [];
    for (const item of items) {
      if (item.status === 'cancelled') continue;
      const title = item.summary || '(Tanpa judul)';
      if (item.start?.date) {
        mapped.push({
          id: item.id || `${title}-${item.start.date}`,
          dateKey: item.start.date,
          time: 'Seharian',
          title,
          source: 'google',
        });
      } else if (item.start?.dateTime) {
        const dt = new Date(item.start.dateTime);
        if (Number.isNaN(dt.getTime())) continue;
        mapped.push({
          id: item.id || `${title}-${toDateKey(dt)}`,
          dateKey: toDateKey(dt),
          time: `${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`,
          title,
          source: 'google',
        });
      }
    }
    return mapped;
  }

  window.DeskIcs = {
    toDateKey,
    parseIcsEvents,
    mapGoogleApiEvents,
  };
})();
