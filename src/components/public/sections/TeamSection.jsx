import "./TeamSection.css";

function displayName(st) {
  const full = `${st?.firstName ?? ""} ${st?.lastName ?? ""}`.trim();
  return full || String(st?.name ?? "").trim() || "Equipo";
}

function ordered(staff) {
  return (Array.isArray(staff) ? staff.slice() : []).sort((a, b) => {
    const d = (Number(a?.displayOrder) || 0) - (Number(b?.displayOrder) || 0);
    if (d) return d;
    const o = (a?.isOwner ? 0 : 1) - (b?.isOwner ? 0 : 1);
    return o || displayName(a).localeCompare(displayName(b), "es");
  });
}

export default function TeamSection({ staff }) {
  const list = ordered(staff);
  if (!list.length) return <p className="teamEmpty">Todavía no hay equipo cargado.</p>;

  return (
    <div className={`teamGrid n${Math.min(list.length, 4)}`}>
      {list.map((st) => {
        const name = displayName(st);
        const skills = (Array.isArray(st?.skills) ? st.skills : []).filter(Boolean);
        return (
          <article key={st.id} className="teamCard">
            <div className="teamPic">
              {st.photoUrl ? (
                <img src={st.photoUrl} alt={name} loading="lazy" />
              ) : (
                <div className="teamPicEmpty">NG</div>
              )}
            </div>
            <div className="teamName">
              {name}
              {skills.length ? <span>{skills.join(" · ")}</span> : null}
            </div>
            {st.bio ? <p className="teamBio">{st.bio}</p> : null}
          </article>
        );
      })}
    </div>
  );
}
