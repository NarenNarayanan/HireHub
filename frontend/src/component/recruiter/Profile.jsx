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

// Safely count words even if the value is undefined/null
const countWords = (text) =>
  (text || "").split(" ").filter((n) => n !== "").length;

const Profile = () => {
  const setPopup = useContext(SetPopupContext);

  const [profileDetails, setProfileDetails] = useState({
    name: "",
    bio: "",
    contactNumber: "",
  });

  const [phone, setPhone] = useState("");

  const handleInput = (key, value) => {
    setProfileDetails((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  useEffect(() => {
    getData();
  }, []);

  const getData = () => {
    axios
      .get(apiList.user, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((response) => {
        const data = response.data || {};

        setProfileDetails({
          name: data.name || "",
          bio: data.bio || "",
          contactNumber: data.contactNumber || "",
        });

        setPhone(data.contactNumber || "");
      })
      .catch((err) => {
        console.error("Error fetching profile:", err);

        setPopup({
          open: true,
          severity: "error",
          message: err.response?.data?.message || "Error loading profile",
        });
      });
  };

  const handleUpdate = () => {
    const updatedDetails = {
      ...profileDetails,
      contactNumber: phone !== "" ? `+${phone}` : "",
    };

    axios
      .put(apiList.user, updatedDetails, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      .then((response) => {
        setPopup({
          open: true,
          severity: "success",
          message: response.data.message,
        });

        getData();
      })
      .catch((err) => {
        console.error("Error updating profile:", err);

        setPopup({
          open: true,
          severity: "error",
          message:
            err.response?.data?.message || "Could not update profile",
        });
      });
  };

  return (
    <div>
      <Card>
        <CardBody>
          <h2>Profile</h2>

          <Input
            label="Name"
            value={profileDetails.name}
            onChange={(event) =>
              handleInput("name", event.target.value)
            }
          />

          <Textarea
            label="Bio (up to 250 words)"
            rows={8}
            value={profileDetails.bio}
            wordCount={countWords(profileDetails.bio)}
            maxWords={250}
            onChange={(event) => {
              const value = event.target.value;

              if (countWords(value) <= 250) {
                handleInput("bio", value);
              }
            }}
          />

          <div>
            <label>Contact number</label>

            <PhoneInput
              country="in"
              value={phone}
              onChange={(value) => setPhone(value)}
            />
          </div>

          <Button onClick={handleUpdate}>
            Update details
          </Button>
        </CardBody>
      </Card>
    </div>
  );
};

export default Profile;