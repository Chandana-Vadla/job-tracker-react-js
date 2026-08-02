import { describe, test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JobCard from "./JobCard";


vi.mock("@mui/material/Dialog", ()=>({
  default: ({children,open})=> open ? <div>{children}</div>: null
}));

vi.mock("@mui/material/DialogTitle", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("@mui/material/DialogContent", () => ({
  default: ({ children }) => <div>{children}</div>,
}));

vi.mock("@mui/material/DialogActions", () => ({
  default: ({ children }) => <div>{children}</div>,
}));



describe("JobCard", () => {

  test("renders job details", () => {
    const job = {
      id: 1,
      company: "Google",
      role: "Frontend Developer",
      status: "Interview",
    };

    render(
      <JobCard
        job={job}
        onDelete={() => {}}
        onEdit={() => {}}
      />
    );

    expect(
      screen.getByText("Google")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Frontend Developer")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Interview")
    ).toBeInTheDocument();
  });

  test("calls onEdit when Edit button is clicked", async () => {
  const user = userEvent.setup();

  const job = {
    id: 1,
    company: "Google",
    role: "Frontend Developer",
    status: "Interview",
  };

  const handleEdit = vi.fn();

  render(
    <JobCard
      job={job}
      onDelete={() => {}}
      onEdit={handleEdit}
    />
  );

  await user.click(
    screen.getByRole("button", { name: /edit/i })
  );

  expect(handleEdit).toHaveBeenCalledTimes(1);

  expect(handleEdit).toHaveBeenCalledWith(job);
});

test("opens confirmation dialog when Delete is clicked", async () => {

    const user = userEvent.setup();

    const job = {
        id:1,
        company:"Google",
        role:"Frontend Developer",
        status:"Interview"
    };

    render(
        <JobCard
            job={job}
            onDelete={()=>{}}
            onEdit={()=>{}}
        />
    );

    expect(
        screen.queryByText("Delete Job")
    ).not.toBeInTheDocument();

    await user.click(
        screen.getByRole("button",{
            name:/delete/i
        })
    );

    expect(
        screen.getByText("Delete Job")
    ).toBeInTheDocument();

});


test("calls onDelete when delete is confirmed", async ()=>{

const user= userEvent.setup();
const handleDelete=vi.fn();

 const job = {
        id:1,
        company:"Google",
        role:"Frontend Developer",
        status:"Interview"
    };

    render(
        <JobCard
            job={job}
            onDelete={handleDelete}
            onEdit={()=>{}}
        />
    );


await user.click(
  screen.getByRole("button", {name: /delete/i})
)


const deleteButtons=  screen.getAllByRole("button", {name: /delete/i})

await user.click(deleteButtons[1])

expect(handleDelete).toHaveBeenCalledTimes(1);
expect(handleDelete).toHaveBeenCalledWith(job.id);


});

});