import { useEffect, useState } from 'react';
import React from 'react';
import axios from 'axios';

import mondaySdk from 'monday-sdk-js';
const monday = mondaySdk();

const S3Config = () => {
  const [formData, setFormData] = useState({
    bucketName: '',
    accessKey: '',
    secretKey: '',
    region: '',
  });
  const [s3ConfigExist, setS3ConfigExist] = useState(false);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [id]: value.trim(),
    }));
  };

  const saveS3Config = async () => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const { bucketName, accessKey, secretKey, region } = formData;

      const response = await axios.post(
        '/s3/config',
        { bucketName, accessKey, secretKey, region },
        { headers: { authorization: sessionToken.data } }
      );
      console.log(response);

      // Clear form after successful submission
      setFormData({
        bucketName: '',
        accessKey: '',
        secretKey: '',
        region: '',
      });

      // Update s3ConfigExist state
      setS3ConfigExist(true);
    } catch (error) {
      console.error(error);
    }
  };

  const checkIfS3ConfigExists = async () => {
    try {
      const sessionToken = await monday.get('sessionToken');
      const response = await axios.get('/s3/config', {
        headers: { authorization: sessionToken.data },
      });
      setS3ConfigExist(response.data.s3ConfigExist);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    checkIfS3ConfigExists();
  }, []);

  return (
    <div
      style={{
        maxWidth: '30vw',
        margin: '0 auto',
        padding: '20px',
        border: '1px solid #ccc',
        borderRadius: '8px',
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
        marginRight: '20px',
      }}
    >
      <h1 style={{ textAlign: 'center', color: '#333' }}>
        S3 Config Credentials
      </h1>
      <h3 style={{ textAlign: 'center', color: '#666' }}>
        {s3ConfigExist
          ? '✅ credentials in secure storage'
          : '❌ no credentials in secure storage'}
      </h3>
      <p style={{ textAlign: 'center', color: '#666' }}>
        Always create access keys with the lowest level permissions. The app
        only support one bucket at a time. Files will be added to
        bucketId/updateId/.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="text"
          id="bucketName"
          placeholder="Bucket Name"
          value={formData.bucketName}
          onChange={handleChange}
          style={{
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <input
          type="text"
          id="accessKey"
          placeholder="Access Key"
          value={formData.accessKey}
          onChange={handleChange}
          style={{
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <input
          type="text"
          id="secretKey"
          placeholder="Secret Key"
          value={formData.secretKey}
          onChange={handleChange}
          style={{
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <input
          type="text"
          id="region"
          placeholder="Region"
          value={formData.region}
          onChange={handleChange}
          style={{
            padding: '10px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <button
          onClick={() => saveS3Config()}
          style={{
            padding: '10px',
            borderRadius: '4px',
            border: 'none',
            backgroundColor: '#007bff',
            color: '#fff',
            cursor: 'pointer',
          }}
        >
          Save
        </button>
      </div>
    </div>
  );
};

export default S3Config;
