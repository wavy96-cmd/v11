(async () => {
  const [fh] = await window.showOpenFilePicker();
  const raw = JSON.parse(await (await fh.getFile()).text());
  const entries = (raw?.data?.character_book?.entries || raw?.character_book?.entries || [])
    .filter(e => !/\[InitVar\]|\[mvu_update\]|Danh sách biến/i.test(e.comment || ''));
  const out = { name: "Cuộc Đời Khác Biệt v1.4 - Lorebook", entries };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
  a.download = 'CuocDoiKhacBiet_Lorebook.json';
  a.click();
})();