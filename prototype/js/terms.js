/*
 * University terms: which week it is, how far away an exam is, and the words for both.
 * Classic script, no DOM access: exposes window.Terms. Load it after i18n.js, because
 * line() reads I18n.lang when it is called.
 *
 * Every date below was read in the university's own calendar for 2026-27. Dates are
 * inclusive ISO days. A university whose calendar we have not read is not listed: those
 * students choose "Other university" and type two dates (see status(), custom).
 *
 * Weeks run Monday to Sunday. A break that fills a whole Monday to Friday is not numbered,
 * except where recessCounts is true (SMU and SUTD number it). Checked by hand:
 *   NUS   2027-01-11  day 0 after Monday 11 Jan   -> week 1
 *   NUS   2027-03-01  day 49, 8th week, 1 recess  -> week 7
 *   NUS   2027-04-16  day 95, 14th week, 1 recess -> week 13
 *   NTU   2027-03-08  day 56, 9th week, 1 recess  -> week 8
 *   SMU   2027-03-08  day 56, recess is week 8    -> week 9
 *   SUTD  2027-03-15  day 49, recess is week 7    -> week 8
 *   UCLA  2026-09-24  before Monday 28 Sep        -> week 0
 * On 2026-12-17: NUS, NTU and SMU are on vacation with 25 days to go; Michigan, Berkeley
 * and SUTD are in exams; UCLA is on winter break with 18 days to go.
 */
(function () {
  const DAY = 86400000;

  // ---- Interface text -------------------------------------------------------------------
  // Same row format as i18n.js: 'key': ['English', '中文'], or [['one', 'other'], '中文'].
  // English is the Singapore wording. Where the Chinese differs by country there are two keys.
  const strings = {
    // Settings: region and university
    'set.regionUni': ['Region and university', '地区和学校'],
    'set.region': ['Region', '地区'],
    'region.sg': ['Singapore', '新加坡'],
    'region.us': ['United States', '美国'],
    'set.uni': ['University', '学校'],
    'uni.other': ['Other university', '其他学校'],
    'set.termStart': ['First day of classes', '开学日期'],
    'set.examStart': ['Exams start', '期末考试开始日期'],
    'err.examStart': ['Exams start after the first day of classes. Check both dates.', '期末考试要晚于开学日期，请核对这两个日期。'],
    'snack.region': ['Region set to {region}. Sample courses changed.', '地区已设为{region}，示例课程已更换。'],

    // Today: the term line
    'term.teachWeek': ['Week {n}', '教学第 {n} 周'], // Singapore.
    'term.week': ['Week {n}', '第 {n} 周'], // United States, and typed dates.
    'term.recess': ['Recess week', 'Recess Week（期中停课）'], // Students in Singapore use the English name in Chinese too.
    'term.fallBreak': ['Fall break', '秋假'],
    'term.thanksgiving': ['Thanksgiving break', '感恩节假期'],
    'term.springBreak': ['Spring break', '春假'],
    'term.reading': ['Reading week', '复习周'],
    'term.studyDays': ['Study days', '复习日'],
    'term.rrr': ['RRR week', 'RRR 复习周'], // Berkeley's own name: reading, review, recitation.
    'term.exams': ['Exam period', '考试周'],
    'term.finals': ['Finals week', '期末周'],
    'term.vacation': ['Vacation', '假期'],
    'term.winterBreak': ['Winter break', '寒假'],
    'term.summerBreak': ['Summer break', '暑假'],
    'term.startsIn': [['{term} starts in {n} day', '{term} starts in {n} days'], '距{term}开学还有 {n} 天'],
    'term.classesIn': [['Classes start in {n} day', 'Classes start in {n} days'], '距开学还有 {n} 天'], // Typed dates: the term has no name.
    'term.examsIn': [['Exams start in {n} day', 'Exams start in {n} days'], '距期末考试开始还有 {n} 天'], // Typed dates.

    // Exams, per course
    'exam.in': [['{code} exam in {n} day', '{code} exam in {n} days'], '距{code}期末考试还有 {n} 天'],
    'exam.tomorrow': ['{code} exam tomorrow', '{code}明天期末考试'],
    'exam.today': ['{code} exam today', '{code}今天期末考试'],
    'exam.on': ['Exam {date}', '期末考试：{date}'],
    'exam.date': ['Exam date', '考试日期'], // Field label.
    'exam.add': ['Add exam date', '添加考试日期'],
    'exam.none': ['No final exam', '没有期末考试'],

    // Course code and course site
    'course.code': ['Course code', '课程代码'],
    'course.codeHint': ['As shown on your timetable', '和课表上的写法一致'],
    'err.courseCode': ['Enter a code such as {code}.', '请输入课程代码，例如{code}。'],
    'lms.other': ['your course site', '课程网站'],
    'import.lms': ['Download the file from {lms}, then share it to this app.', '从{lms}下载文件，再分享到本应用。'],
  };

  // United States wording. English only: the Chinese column is the same in both countries.
  const stringsUS = {
    'set.examStart': 'Finals start',
    'err.examStart': 'Finals start after the first day of classes. Check both dates.',
    'term.examsIn': ['Finals start in {n} day', 'Finals start in {n} days'],
    'exam.in': ['{code} final in {n} day', '{code} final in {n} days'],
    'exam.tomorrow': '{code} final tomorrow',
    'exam.today': '{code} final today',
    'exam.on': 'Final {date}',
    'exam.date': 'Final exam date',
    'exam.add': 'Add final exam date',
    'course.codeHint': 'As shown on your class schedule',
  };

  // ---- Calendars ------------------------------------------------------------------------
  // weeks.from is the Monday of week 1, weeks.last the highest week number.
  // until: the last day this data can speak for. After it status() returns null.
  const other = () => ({ id: 'other', short: strings['uni.other'], name: strings['uni.other'], lms: null, recessCounts: false, terms: [] });
  const term = (id, kind, name, classes, weeks, breaks, reading, exams) => (
    { id, kind, name, classes, weeks, breaks: breaks.map(([k, from, to]) => ({ kind: k, from, to })), reading, exams });

  const UNIS = {
    sg: [
      // https://nus.edu.sg/registrar/docs/default-source/calendar/ay2026-2027.pdf (30 Jul 2026)
      { id: 'nus', short: ['NUS', 'NUS'], name: ['National University of Singapore (NUS)', '新加坡国立大学（NUS）'], lms: 'Canvas', recessCounts: false, until: '2027-08-01', terms: [
        term('nus-2026-1', 'sem1', ['Semester 1', '第一学期'], ['2026-08-10', '2026-11-13'], { from: '2026-08-10', last: 13 },
          [['recess', '2026-09-19', '2026-09-27']], ['2026-11-14', '2026-11-20'], ['2026-11-21', '2026-12-05']),
        term('nus-2026-2', 'sem2', ['Semester 2', '第二学期'], ['2027-01-11', '2027-04-16'], { from: '2027-01-11', last: 13 },
          [['recess', '2027-02-20', '2027-02-28']], ['2027-04-17', '2027-04-23'], ['2027-04-24', '2027-05-08']),
      ] },
      // NTU Academic Calendar (Semester) AY2026-27 (19 May 2026). NTU has one "revision and
      // examination" period, so reading is null.
      { id: 'ntu', short: ['NTU', 'NTU'], name: ['Nanyang Technological University (NTU)', '南洋理工大学（NTU）'], lms: 'NTULearn', recessCounts: false, until: '2027-07-31', terms: [
        term('ntu-2026-1', 'sem1', ['Semester 1', '第一学期'], ['2026-08-10', '2026-11-13'], { from: '2026-08-10', last: 13 },
          [['recess', '2026-09-28', '2026-10-02']], null, ['2026-11-16', '2026-12-04']),
        term('ntu-2026-2', 'sem2', ['Semester 2', '第二学期'], ['2027-01-11', '2027-04-16'], { from: '2027-01-11', last: 13 },
          [['recess', '2027-03-01', '2027-03-05']], null, ['2027-04-19', '2027-05-07']),
      ] },
      // https://www.smu.edu.sg/sites/default/files/courses/calendars/ug-jd/2026-2027.pdf
      { id: 'smu', short: ['SMU', 'SMU'], name: ['Singapore Management University (SMU)', '新加坡管理大学（SMU）'], lms: 'eLearn', recessCounts: true, until: '2027-08-08', terms: [
        term('smu-2026-1', 'sem1', ['Term 1', '第一学期（Term 1）'], ['2026-08-17', '2026-11-22'], { from: '2026-08-17', last: 14 },
          [['recess', '2026-10-05', '2026-10-11']], null, ['2026-11-23', '2026-12-06']),
        term('smu-2026-2', 'sem2', ['Term 2', '第二学期（Term 2）'], ['2027-01-11', '2027-04-18'], { from: '2027-01-11', last: 14 },
          [['recess', '2027-03-01', '2027-03-07']], null, ['2027-04-19', '2027-05-02']),
      ] },
      // https://www.sutd.edu.sg/education/undergraduate/academic-calendar/overview/ay2024-onwards/
      // The exam days are inside week 14, so classes end the day before. SUTD's trimester
      // numbers follow the calendar year, so the month names the term more clearly. The May
      // trimester is for some cohorts only and is left out, so this data stops on 16 May.
      { id: 'sutd', short: ['SUTD', 'SUTD'], name: ['Singapore University of Technology and Design (SUTD)', '新加坡科技设计大学（SUTD）'], lms: 'eDimension', recessCounts: true, until: '2027-05-16', terms: [
        term('sutd-2026-9', 'sem1', ['September 2026 term', '2026 年 9 月学期'], ['2026-09-14', '2026-12-15'], { from: '2026-09-14', last: 14 },
          [['recess', '2026-10-25', '2026-11-01']], null, ['2026-12-16', '2026-12-18']),
        term('sutd-2027-1', 'sem2', ['January 2027 term', '2027 年 1 月学期'], ['2027-01-25', '2027-04-27'], { from: '2027-01-25', last: 14 },
          [['recess', '2027-03-07', '2027-03-14']], null, ['2027-04-28', '2027-04-30']),
      ] },
      other(),
    ],
    us: [
      // https://ro.umich.edu/sites/default/files/calendar/pdfs/Cal_2026-2027.pdf
      // Study days also fall between exam days (1-2 May) and are covered by the exam period.
      { id: 'michigan', short: ['Michigan', '密歇根大学'], name: ['University of Michigan', '密歇根大学'], lms: 'Canvas', recessCounts: false, readingKey: 'term.studyDays', until: '2027-08-20', terms: [
        term('michigan-2026-fall', 'fall', ['Fall 2026', '2026 秋季学期'], ['2026-08-31', '2026-12-11'], { from: '2026-08-31', last: 15 },
          [['fallbreak', '2026-10-19', '2026-10-20'], ['thanksgiving', '2026-11-25', '2026-11-27']], ['2026-12-12', '2026-12-13'], ['2026-12-14', '2026-12-21']),
        term('michigan-2027-winter', 'winter', ['Winter 2027', '2027 冬季学期'], ['2027-01-13', '2027-04-27'], { from: '2027-01-11', last: 15 },
          [['spring', '2027-03-06', '2027-03-14']], ['2027-04-28', '2027-04-28'], ['2027-04-29', '2027-05-06']),
      ] },
      // https://registrar.berkeley.edu/wp-content/uploads/UCB_AcademicCalendar_2026-27_a11y.pdf
      { id: 'berkeley', short: ['UC Berkeley', '加州大学伯克利分校'], name: ['UC Berkeley', '加州大学伯克利分校'], lms: 'bCourses', recessCounts: false, readingKey: 'term.rrr', until: '2027-08-13', terms: [
        term('berkeley-2026-fall', 'fall', ['Fall 2026', '2026 秋季学期'], ['2026-08-26', '2026-12-04'], { from: '2026-08-24', last: 15 },
          [['thanksgiving', '2026-11-25', '2026-11-27']], ['2026-12-07', '2026-12-11'], ['2026-12-14', '2026-12-18']),
        term('berkeley-2027-spring', 'spring', ['Spring 2027', '2027 春季学期'], ['2027-01-19', '2027-04-30'], { from: '2027-01-18', last: 14 },
          [['spring', '2027-03-22', '2027-03-26']], ['2027-05-03', '2027-05-07'], ['2027-05-10', '2027-05-14']),
      ] },
      // https://registrar.ucla.edu/portals/50/documents/calendar/academiccalendar26-27.pdf
      // Quarters. Exams include the weekend of common finals. Fall starts on a Thursday, which
      // UCLA calls week 0.
      { id: 'ucla', short: ['UCLA', 'UCLA'], name: ['UCLA', '加州大学洛杉矶分校（UCLA）'], lms: 'Bruin Learn', recessCounts: false, until: '2027-09-10', terms: [
        term('ucla-2026-fall', 'fall', ['Fall 2026', '2026 秋季学季'], ['2026-09-24', '2026-12-04'], { from: '2026-09-28', last: 10 },
          [['thanksgiving', '2026-11-26', '2026-11-27']], null, ['2026-12-05', '2026-12-11']),
        term('ucla-2027-winter', 'winter', ['Winter 2027', '2027 冬季学季'], ['2027-01-04', '2027-03-12'], { from: '2027-01-04', last: 10 },
          [], null, ['2027-03-13', '2027-03-19']),
        term('ucla-2027-spring', 'spring', ['Spring 2027', '2027 春季学季'], ['2027-03-29', '2027-06-04'], { from: '2027-03-29', last: 10 },
          [], null, ['2027-06-05', '2027-06-11']),
      ] },
      other(),
    ],
  };

  // ---- Dates ----------------------------------------------------------------------------
  // Days since 1970 from the date's own parts, so the device's time zone never matters.
  const num = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) return NaN;
    const ms = Date.UTC(+m[1], m[2] - 1, +m[3]);
    // Date.UTC rolls 31 Feb over into March. Such a date is a typing error, not a day.
    return new Date(ms).getUTCDate() === +m[3] ? ms / DAY : NaN;
  };
  const daysTo = (fromIso, toIso) => num(toIso) - num(fromIso);
  // Day 0 (1 Jan 1970) was a Thursday, so day 4 was a Monday.
  const weekday = (d) => (((d - 4) % 7) + 7) % 7; // 0 = Monday
  const monday = (d) => d - weekday(d);

  // ---- Term status ----------------------------------------------------------------------
  const find = (region, uniId) => (UNIS[region] || []).find((u) => u.id === uniId) || null;

  // A break that ends on a Friday or Saturday lasts over the weekend.
  const breakEnd = (b) => { const d = num(b.to), w = weekday(d); return w >= 4 ? d + 6 - w : d; };

  // Whole Monday to Friday weeks of a break that start on or before the given Monday.
  const breakWeeks = (b, mon) => {
    let n = 0;
    for (let m = monday(num(b.from) + 6); m + 4 <= num(b.to); m += 7) if (m <= mon) n += 1;
    return n;
  };
  const weekOf = (uni, tm, d) => {
    const mon = monday(d);
    const skipped = uni.recessCounts ? 0 : tm.breaks.reduce((n, b) => n + breakWeeks(b, mon), 0);
    return (mon - num(tm.weeks.from)) / 7 + 1 - skipped;
  };

  function status(region, uniId, todayIso, custom) {
    const d = num(todayIso);
    if (Number.isNaN(d)) return null;
    if (uniId === 'other') return customStatus(d, custom);
    const uni = find(region, uniId);
    if (!uni || d > num(uni.until)) return null;

    const nextTerm = uni.terms.find((x) => num(x.classes[0]) > d);
    const next = nextTerm ? { term: nextTerm, days: num(nextTerm.classes[0]) - d } : null;
    const tm = uni.terms.find((x) => d >= num(x.classes[0]) && d <= num(x.exams[1]));
    if (!tm) {
      // Before the first term in the data, speak only about a start that is near.
      if (nextTerm === uni.terms[0] && next.days > 120) return null;
      return next ? { phase: 'vacation', next } : { phase: 'vacation' };
    }

    const out = (phase, week) => {
      const s = { phase, term: tm };
      if (week != null) s.week = week;
      if (next) s.next = next;
      return s;
    };
    // Latest period first, so a weekend between two periods belongs to the one before it.
    if (d >= num(tm.exams[0])) return out('exams');
    if (tm.reading && d >= num(tm.reading[0])) return out('reading');
    const b = tm.breaks.find((x) => d >= num(x.from) && d <= breakEnd(x));
    // SUTD's recess opens on the Sunday before its numbered week, hence the day after b.from.
    if (b) return out(b.kind, uni.recessCounts ? weekOf(uni, tm, num(b.from) + 1) : null);
    return out('class', weekOf(uni, tm, d));
  }

  // Dates the student typed: { start, examStart }, either may be empty. We know no breaks, so
  // the week counts every calendar week since the start. The exam period has no known end:
  // two weeks is the longest we claim.
  function customStatus(d, custom) {
    if (!custom) return null;
    const s = num(custom.start);
    let e = num(custom.examStart);
    if (e <= s) e = NaN; // entered the wrong way round: see customError()
    const tm = { id: 'custom', kind: null, name: null, classes: [custom.start || null, null], breaks: [], reading: null, exams: [custom.examStart || null, null] };
    if (d < s) return { phase: 'vacation', next: { term: tm, days: s - d } };
    if (d >= e) return d < e + 14 ? { phase: 'exams', term: tm } : null;
    const out = { phase: 'class', term: tm };
    if (!Number.isNaN(s)) out.week = (monday(d) - monday(s)) / 7 + 1;
    if (!Number.isNaN(e)) out.examsIn = e - d;
    // With no exam date, an old start date says nothing about today.
    return out.examsIn || out.week <= 20 ? out : null;
  }
  // The i18n key of what is wrong with the typed dates, or null.
  const customError = (custom) => (custom && daysTo(custom.start, custom.examStart) <= 0 ? 'err.examStart' : null);

  // ---- Exams ----------------------------------------------------------------------------
  // course.exam is 'YYYY-MM-DD'. course.examTime (optional, 'HH:MM') orders exams on one day.
  const examsFor = (courses, todayIso) => (courses || [])
    .map((course) => ({ course, date: course.exam, days: daysTo(todayIso, course.exam) }))
    .filter((x) => x.days >= 0)
    .sort((a, b) => a.days - b.days || String(a.course.examTime || '').localeCompare(String(b.course.examTime || '')));

  // ---- The line on Today ----------------------------------------------------------------
  const NEAR = 28;
  const pick = (pair) => pair[window.I18n && window.I18n.lang === 'zh' ? 1 : 0];
  const BREAK_KEY = { recess: 'term.recess', fallbreak: 'term.fallBreak', thanksgiving: 'term.thanksgiving', spring: 'term.springBreak' };
  const vacationKey = (region, todayIso) => {
    if (region !== 'us') return 'term.vacation';
    return /-(12|01)-/.test(todayIso) ? 'term.winterBreak' : 'term.summerBreak';
  };

  function line(region, uniId, todayIso, courses, custom) {
    const ex = examsFor(courses, todayIso)[0];
    if (ex && ex.days <= NEAR) {
      // A code such as "ECON 101" stays on one line.
      const code = String(ex.course.code || ex.course.name || '').replace(/ /g, '\u00A0');
      const key = ex.days === 0 ? 'exam.today' : ex.days === 1 ? 'exam.tomorrow' : 'exam.in';
      return { key, p: { code, n: ex.days }, icon: 'assignment' };
    }
    const s = status(region, uniId, todayIso, custom);
    if (!s) return null;
    const us = region === 'us';
    if (s.phase === 'exams') return { key: us ? 'term.finals' : 'term.exams', p: {}, icon: 'assignment' };
    if (s.phase === 'reading') return { key: find(region, uniId).readingKey || 'term.reading', p: {}, icon: 'menu_book' };
    if (BREAK_KEY[s.phase]) return { key: BREAK_KEY[s.phase], p: {}, icon: 'event' };
    if (s.phase === 'class') {
      // For typed dates the countdown is certain and the week number is not: we know no breaks.
      if (s.examsIn) return { key: 'term.examsIn', p: { n: s.examsIn }, icon: 'event' };
      return { key: us || uniId === 'other' ? 'term.week' : 'term.teachWeek', p: { n: s.week }, icon: 'calendar_today' };
    }
    if (!s.next) return { key: vacationKey(region, todayIso), p: {}, icon: 'event' };
    const n = s.next.days;
    return s.next.term.name
      ? { key: 'term.startsIn', p: { term: pick(s.next.term.name), n }, icon: 'event' }
      : { key: 'term.classesIn', p: { n }, icon: 'event' };
  }

  // ---- Courses --------------------------------------------------------------------------
  const lms = (region, uniId) => { const u = find(region, uniId); return u ? u.lms : null; };

  // EC1101E, FAS1101, ECON 101, ECON 10A, COM SCI 31, DATA C8, COR-STAT1202, 02.208.
  // Only a check: the code is stored and shown exactly as the student typed it.
  const CODE = /^(?:[A-Z&]{2,8}(?:[ -][A-Z&]{2,8})?[ -]?[A-Z]{0,2}\d{1,4}[A-Z]{0,3}|\d{2}\.\d{3}[A-Z]{0,2})$/i;
  const codeOk = (code) => CODE.test(String(code || '').trim());
  const codePlaceholder = (region) => (region === 'us' ? 'ECON 101' : 'EC1101E');

  window.Terms = { UNIS, status, line, daysTo, examsFor, customError, lms, codeOk, codePlaceholder, strings, stringsUS };
})();
