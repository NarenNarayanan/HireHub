import { useContext, useEffect, useState } from "react";
import axios from "axios";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

import { Card, CardBody } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Button } from "../../components/ui/button";
import { SetPopupContext } from "../../App";
import apiList from "../../lib/apiList";

const countWords = (text) => text.split(" ").filter((n) => n !== "").length;

const Profile = () => {
  const setPopup = useContext(SetPopupContext);
  const [profileDetails, setProfileDetails] = useState({ name: "", bio: "", contactNumber: "" });
  const [phone, setPhone] = useState("");

  const handleInput = (key, value) => setProfileDetails({ ...profileDetails, [key]: value });

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    axios
      .get(apiList.user, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } })
      .then((response) => {
        setProfileDetails(response.data);
        setPhone(response.data.contactNumber);
      })
      .catch(() => setPopup({ open: true, severity: "error", message: "Error" }));
  };

  const handleUpdate = () => {
    const updatedDetails = {
      ...profileDetails,
      contactNumber: phone !== "" ? `+${phone}` : "",
    };

    axios
      .put(apiList.user, updatedDetails, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then((response) => {
        setPopup({ open: true, severity: "success", message: response.data.message });
        getData();
      })
      .catch((err) => {
        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Could not update",
        });
      });
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-6 py-12">
      <h1 className="font-display text-3xl font-medium text-ink">Profile</h1>
      <Card>
        <CardBody className="flex flex-col gap-6">
          <Input
            label="Name"
            value={profileDetails.name}
            onChange={(event) => handleInput("name", event.target.value)}
          />
          <Textarea
            label="Bio (up to 250 words)"
            rows={8}
            value={profileDetails.bio}
            wordCount={countWords(profileDetails.bio)}
            maxWords={250}
            onChange={(event) => {
              if (countWords(event.target.value) <= 250) handleInput("bio", event.target.value);
            }}
          />
          <div className="hh-phone flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink-500">Contact number</label>
            <PhoneInput country="in" value={phone} onChange={(p) => setPhone(p)} />
          </div>
          <Button onClick={handleUpdate} size="lg" className="self-start">
            Update details
          </Button>
        </CardBody>
      </Card>
    </div>
  );
};

export default Profile;
