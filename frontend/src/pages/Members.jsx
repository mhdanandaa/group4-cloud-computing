import { card } from "../components/ui";
const members = [
  {
    name: "Darel Ajni Fahrezi",
    nim: "103012580009",
    photo: "/members/darel.png",
  },
  {
    name: "Yasser Abdullah Ramadhan",
    nim: "103012580039",
    photo: "/members/yasser.png",
  },
  {
    name: "Luthfi Revansyah Pratama",
    nim: "103012580027",
    photo: "/members/upi.png",
  },
  {
    name: "Mhd. Ananda ridho Alfadillah",
    nim: "103012580002",
    photo: "/members/fadil.png",
  },
];
export default function Members() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {members.map((m) => (
        <div key={m.nim} className={card + " text-center"}>
          <div className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-3xl font-bold text-white shadow-lg shadow-indigo-500/30">
            {m.name[0]}
            <img
              src={m.photo}
              alt={m.name}
              className="absolute inset-0 h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <h3 className="font-bold text-slate-800">{m.name}</h3>
          <p className="text-sm text-slate-500">{m.nim}</p>
        </div>
      ))}
    </div>
  );
}
