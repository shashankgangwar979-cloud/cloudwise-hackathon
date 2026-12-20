import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const users = Number(body.users);
    const traffic = Number(body.traffic);
    const storage = Number(body.storage);
    const transfer = Number(body.transfer);

    if (
      !name ||
      name.length > 100 ||
      !Number.isInteger(users) ||
      users < 1 ||
      users > 1000000 ||
      !Number.isInteger(traffic) ||
      traffic < 0 ||
      traffic > 1000000 ||
      !Number.isFinite(storage) ||
      storage < 0 ||
      storage > 1000000 ||
      !Number.isFinite(transfer) ||
      transfer < 0 ||
      transfer > 1000000
    ) {
      return NextResponse.json(
        { error: "Invalid scenario inputs" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("scenarios")
      .insert({
        name,
        users,
        traffic,
        storage_gb: storage,
        transfer_gb: transfer,
        os_control: body.osControl === true,
        campus_data: body.campusData === true,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        id: data.id,
        url: `/scenario/${data.id}`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request" },
      { status: 400 }
    );
  }
}