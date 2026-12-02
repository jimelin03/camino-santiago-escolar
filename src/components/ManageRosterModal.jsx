import React, { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  Users,
  FolderPlus,
  Trash2,
  Pencil,
  Check,
  X,
  Search,
  Sparkles,
  IdCard,
  CheckCircle2,
} from 'lucide-react';
import SlideDrawer from './SlideDrawer';
import AvatarSvg from './AvatarSvg';
import { STUDENT_AVATARS } from '../data/avatars';
import { CLASS_ICON_OPTIONS, ClassBadgeIcon, normalizeClassIconId } from './CaminoIcons';

const CLASS_COLORS = ['#2E6B4E', '#2563EB', '#D98A16', '#7C3AED', '#0F766E', '#E11D48'];

export default function ManageRosterModal({
  isOpen,
  initialClassId,
  classes,
  students,
  onClose,
  onAddStudent,
  onAddStudentsBulk,
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onDeleteStudent,
  onOpenStudentProfile,
}) {
  const [tab, setTab] = useState('bulk'); // 'bulk' | 'single' | 'list' | 'classes'
  const [studentName, setStudentName] = useState('');
  const [classId, setClassId] = useState(initialClassId || classes[0]?.id || '');
  const [avatarId, setAvatarId] = useState(STUDENT_AVATARS[0].id);
  const [bulkText, setBulkText] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState(null);

  const [listClassFilter, setListClassFilter] = useState('all');
  const [listSearch, setListSearch] = useState('');

  const [newClassName, setNewClassName] = useState('');
  const [newClassIcon, setNewClassIcon] = useState('leaf');
  const [newClassColor, setNewClassColor] = useState('#2E6B4E');

  const [editingClassId, setEditingClassId] = useState(null);
  const [editClassName, setEditClassName] = useState('');
  const [editClassIcon, setEditClassIcon] = useState('leaf');
  const [editClassColor, setEditClassColor] = useState('#2E6B4E');

  useEffect(() => {
    if (isOpen) {
      const targetClass = initialClassId || classes[0]?.id || '';
      setClassId(targetClass);
      setListClassFilter(initialClassId || 'all');
      setStudentName('');
      setBulkText('');
      setBulkFeedback(null);
      setNewClassName('');
      setEditingClassId(null);
      setListSearch('');
    }
  }, [isOpen, initialClassId, classes]);

  const parsedBulkNames = useMemo(() => {
    return bulkText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [bulkText]);

  const filteredRoster = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return students.filter((s) => {
      if (listClassFilter !== 'all' && s.classId !== listClassFilter) return false;
      if (q && !s.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [students, listClassFilter, listSearch]);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes]);

  const handleAddSingle = (e) => {
    e.preventDefault();
    if (!studentName.trim() || !classId) return;
    onAddStudent(studentName.trim(), classId, avatarId);
    setStudentName('');
    const nextIdx = (STUDENT_AVATARS.findIndex((a) => a.id === avatarId) + 1) % STUDENT_AVATARS.length;
    setAvatarId(STUDENT_AVATARS[nextIdx].id);
  };

  const handleAddBulk = (e) => {
    e.preventDefault();
    if (parsedBulkNames.length === 0 || !classId) return;
    const added = onAddStudentsBulk(bulkText, classId);
    if (added > 0) {
      const targetCls = classMap.get(classId);
      setBulkText('');
      setBulkFeedback({
        count: added,
        className: targetCls ? targetCls.name : 'la clase',
      });
    }
  };

  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const created = onAddClass(newClassName.trim(), newClassColor, newClassIcon);
    if (created) {
      setClassId(created.id);
      setNewClassName('');
    }
  };

  const startEditClass = (cls) => {
    setEditingClassId(cls.id);
    setEditClassName(cls.name);
    setEditClassIcon(normalizeClassIconId(cls.icon));
    setEditClassColor(cls.color || '#2E6B4E');
  };

  const handleSaveEditClass = (e) => {
    e.preventDefault();
    if (!editingClassId || !editClassName.trim()) return;
    onUpdateClass(editingClassId, {
      name: editClassName.trim(),
      icon: editClassIcon,
      color: editClassColor,
    });
    setEditingClassId(null);
  };

  return (
    <SlideDrawer
      isOpen={isOpen}
      onClose={onClose}
      widthClass="max-w-2xl"
      subtitle="Gestión de clases y alumnado"
      title="Clases y perfiles de alumnos"
      icon={<Users className="w-5 h-5" />}
    >
      <div className="space-y-5">
        {/* Mode Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs">
          <button
            type="button"
            onClick={() => {
              setTab('bulk');
              setBulkFeedback(null);
            }}
            className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'bulk' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-stone-100'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Pegar lista</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('single')}
            className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'single' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-stone-100'
            }`}
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span>1 alumno/a</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('classes')}
            className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'classes' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-stone-100'
            }`}
          >
            <FolderPlus className="w-4 h-4 shrink-0" />
            <span>Clases ({classes.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('list')}
            className={`px-3 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'list' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-stone-100'
            }`}
          >
            <IdCard className="w-4 h-4 shrink-0" />
            <span>Lista ({students.length})</span>
          </button>
        </div>

        {/* TAB 1: BULK PASTE */}
        {tab === 'bulk' && (
          <form onSubmit={handleAddBulk} className="bg-white rounded-3xl p-5 border border-stone-200 space-y-4 shadow-xs">
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-50 border border-amber-200">
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs font-semibold text-amber-950 leading-relaxed">
                <strong>Alta rápida para clases enteras (ej. 25 alumnos):</strong> pega los nombres (o iniciales/apodos por privacidad) uno por línea o separados por comas. Cada alumno recibirá un retrato de peregrino automáticamente.
              </div>
            </div>

            {bulkFeedback && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-emerald-900 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    {bulkFeedback.count} perfiles añadidos a {bulkFeedback.className}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setListClassFilter(classId);
                    setTab('list');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold cursor-pointer shrink-0"
                >
                  Ver lista →
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-1.5">
                Clase destino
              </label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-white text-sm font-bold text-slate-800 focus:border-emerald-600 focus:outline-none"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({students.filter((s) => s.classId === c.id).length} alumnos)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-extrabold text-slate-600">
                  Pega los nombres (uno por línea o separados por comas)
                </label>
                {parsedBulkNames.length > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black">
                    {parsedBulkNames.length} {parsedBulkNames.length === 1 ? 'alumno detectado' : 'alumnos detectados'}
                  </span>
                )}
              </div>
              <textarea
                rows={8}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={'Adrián\nAlba\nBruno\nCarmen\nDiego\nElena\n... (pega aquí los 25 nombres de la clase)'}
                required
                className="w-full px-3.5 py-3 rounded-2xl border-2 border-stone-200 focus:border-emerald-600 focus:outline-none text-sm font-semibold text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={parsedBulkNames.length === 0}
              className="w-full py-3.5 rounded-2xl text-white font-black text-sm shadow-md cursor-pointer disabled:opacity-40 transition"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              {parsedBulkNames.length > 0
                ? `+ Crear ${parsedBulkNames.length} perfiles con avatares`
                : 'Crear todos los perfiles automáticamente'}
            </button>
          </form>
        )}

        {/* TAB 2: ADD SINGLE STUDENT */}
        {tab === 'single' && (
          <form onSubmit={handleAddSingle} className="bg-white rounded-3xl p-5 border border-stone-200 space-y-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1.5">
                  Nombre o apodo del alumno/a
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Ej. Elena, Marcos M., L.G."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 focus:border-emerald-600 focus:outline-none text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-slate-600 mb-1.5">
                  Clase / Grupo
                </label>
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-white text-sm font-bold focus:border-emerald-600 focus:outline-none"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-slate-600 mb-2">
                Elige su avatar de peregrino
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {STUDENT_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarId(av.id)}
                    className={`p-1.5 rounded-2xl border-2 flex items-center justify-center transition cursor-pointer ${
                      avatarId === av.id
                        ? 'border-amber-400 bg-amber-50 scale-110 shadow-sm'
                        : 'border-transparent hover:bg-stone-100'
                    }`}
                    title={av.name}
                  >
                    <AvatarSvg avatarId={av.id} size={42} />
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl text-white font-black text-sm shadow-md cursor-pointer"
              style={{ backgroundColor: 'var(--school-primary)' }}
            >
              + Añadir perfil a la clase
            </button>
          </form>
        )}

        {/* TAB 3: CLASSES CRUD (Vector Icon Picker — zero emojis!) */}
        {tab === 'classes' && (
          <div className="space-y-4">
            <form
              onSubmit={handleCreateClass}
              className="p-5 rounded-3xl bg-white border border-stone-200 space-y-3 shadow-xs"
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Crear nueva clase o grupo
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Ej. 4.º Primaria A, 5.º B, Infantil 5 años..."
                  required
                  className="flex-1 px-3.5 py-2.5 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-bold"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-white font-extrabold text-sm cursor-pointer shadow-sm shrink-0"
                  style={{ backgroundColor: 'var(--school-primary)' }}
                >
                  + Crear
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1 flex-wrap">
                  {CLASS_ICON_OPTIONS.map((ic) => (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => setNewClassIcon(ic.id)}
                      title={ic.label}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition ${
                        newClassIcon === ic.id
                          ? 'bg-amber-300 text-slate-950 ring-2 ring-amber-500 scale-105'
                          : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
                      }`}
                    >
                      <ClassBadgeIcon icon={ic.id} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  {CLASS_COLORS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setNewClassColor(col)}
                      className={`w-6 h-6 rounded-full cursor-pointer transition ${
                        newClassColor === col ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : ''
                      }`}
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
              </div>
            </form>

            {/* Existing Classes List with Inline Edit & Delete */}
            <div className="space-y-2.5">
              {classes.map((cls) => {
                const stuCount = students.filter((s) => s.classId === cls.id).length;
                const isEditing = editingClassId === cls.id;

                if (isEditing) {
                  return (
                    <form
                      key={cls.id}
                      onSubmit={handleSaveEditClass}
                      className="p-4 rounded-2xl border-2 border-amber-400 bg-amber-50/50 space-y-3"
                    >
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editClassName}
                          onChange={(e) => setEditClassName(e.target.value)}
                          required
                          autoFocus
                          className="flex-1 px-3 py-2 rounded-xl border-2 border-stone-200 bg-white focus:border-emerald-600 focus:outline-none text-sm font-bold"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>Guardar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingClassId(null)}
                          className="p-2 rounded-xl bg-white border border-stone-200 text-slate-600 hover:bg-stone-100 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1 flex-wrap">
                          {CLASS_ICON_OPTIONS.map((ic) => (
                            <button
                              key={ic.id}
                              type="button"
                              onClick={() => setEditClassIcon(ic.id)}
                              title={ic.label}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer ${
                                editClassIcon === ic.id
                                  ? 'bg-amber-300 text-slate-950 ring-2 ring-amber-500'
                                  : 'bg-white text-slate-600'
                              }`}
                            >
                              <ClassBadgeIcon icon={ic.id} className="w-3.5 h-3.5" />
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {CLASS_COLORS.map((col) => (
                            <button
                              key={col}
                              type="button"
                              onClick={() => setEditClassColor(col)}
                              className={`w-5 h-5 rounded-full cursor-pointer ${
                                editClassColor === col ? 'ring-2 ring-offset-2 ring-slate-800' : ''
                              }`}
                              style={{ backgroundColor: col }}
                            />
                          ))}
                        </div>
                      </div>
                    </form>
                  );
                }

                return (
                  <div
                    key={cls.id}
                    className="flex items-center justify-between px-4 py-3 rounded-2xl border border-stone-200 bg-white shadow-2xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs"
                        style={{ backgroundColor: cls.color }}
                      >
                        <ClassBadgeIcon icon={cls.icon} className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-slate-900 truncate">{cls.name}</div>
                        <div className="text-xs font-bold text-slate-500">
                          {stuCount} {stuCount === 1 ? 'alumno/a' : 'alumnos/as'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditClass(cls)}
                        className="p-2 rounded-xl text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                        title="Editar nombre, icono o color de la clase"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      {classes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteClass(cls.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                          title="Eliminar clase (sus alumnos pasarán a otra clase)"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: ROSTER DIRECTORY */}
        {tab === 'list' && (
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200 space-y-4 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  placeholder="Buscar por nombre..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-stone-200 text-xs sm:text-sm font-bold focus:border-emerald-600 focus:outline-none"
                />
              </div>
              <select
                value={listClassFilter}
                onChange={(e) => setListClassFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border-2 border-stone-200 bg-white text-xs sm:text-sm font-bold focus:border-emerald-600 focus:outline-none"
              >
                <option value="all">Todas las clases ({students.length})</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({students.filter((s) => s.classId === c.id).length})
                  </option>
                ))}
              </select>
            </div>

            {filteredRoster.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs font-bold">
                No hay perfiles que coincidan con este filtro.
              </div>
            ) : (
              <div className="divide-y divide-stone-100 max-h-[55vh] overflow-y-auto custom-scroll pr-1">
                {filteredRoster.map((st) => {
                  const cls = classMap.get(st.classId);
                  return (
                    <div key={st.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarSvg
                          avatarId={st.avatarId}
                          customConfig={st.customAvatarConfig}
                          customPhotoUrl={st.customAvatarDataUrl}
                          size={38}
                          className="shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-extrabold text-sm text-slate-900 truncate">{st.name}</div>
                          {cls && (
                            <div className="text-[11px] font-bold text-slate-500 inline-flex items-center gap-1">
                              <ClassBadgeIcon icon={cls.icon} className="w-3 h-3" />
                              <span>{cls.name}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {onOpenStudentProfile && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenStudentProfile(st);
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-extrabold cursor-pointer transition"
                          >
                            Credencial
                          </button>
                        )}
                        {onDeleteStudent && (
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(st.id)}
                            className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                            title={`Eliminar perfil de ${st.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </SlideDrawer>
  );
}
