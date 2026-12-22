  /* روز هفته زیر تاریخ‌ها و عنصرهای همیشگی صفحه (توابع خالص تاریخ و متن: js/lib) */
  function refreshDateLong(){
    /* روز هفته کنار برچسب «تاریخ» می‌نشیند. */
    const a = document.getElementById('dateLong');
    const b = document.getElementById('viewDateLong');
    if(a) a.textContent = faDateLong(document.getElementById('reportDate').value);
    if(b) b.textContent = faDateLong(document.getElementById('viewDate').value);
  }

  /* ====== عناصر ====== */
  const crewRows = document.getElementById('crewRows');
  const issueRows = document.getElementById('issueRows');
  const machineRows = document.getElementById('machineRows');
  const dateInput = document.getElementById('reportDate');
  const dateNote = document.getElementById('dateNote');
  const viewDate = document.getElementById('viewDate');
  const form = document.getElementById('reportForm');
  const statusMsg = document.getElementById('statusMsg');
  const submitBtn = document.getElementById('submitBtn');
  const loadBtn = document.getElementById('loadBtn');
  const dock = document.getElementById('dock');

