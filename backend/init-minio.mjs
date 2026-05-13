import { S3Client, CreateBucketCommand, PutBucketPolicyCommand } from "@aws-sdk/client-s3";

// 📚 TEACHER NOTE: This script prepares your local vault for images!
const client = new S3Client({
    endpoint: "http://localhost:9002",
    region: "us-east-1",
    credentials: {
        accessKeyId: "minioadmin",
        secretAccessKey: "minioadmin",
    },
    forcePathStyle: true,
});

async function init() {
    const bucketName = "medusa-media";
    console.log(`🏗️ Initializing bucket: ${bucketName}...`);

    try {
        await client.send(new CreateBucketCommand({ Bucket: bucketName }));
        console.log("✅ Bucket created!");

        // Set policy to allow public read (Required for storefront to see images)
        const policy = {
            Version: "2012-10-17",
            Statement: [
                {
                    Effect: "Allow",
                    Principal: "*",
                    Action: ["s3:GetObject"],
                    Resource: [`arn:aws:s3:::${bucketName}/*`],
                },
            ],
        };

        await client.send(new PutBucketPolicyCommand({
            Bucket: bucketName,
            Policy: JSON.stringify(policy),
        }));
        console.log("🔓 Public access enabled for images.");

    } catch (err) {
        if (err.name === "BucketAlreadyOwnedByYou" || err.name === "BucketAlreadyExists") {
            console.log("◽ Bucket already exists, skipping creation.");
        } else {
            console.error("❌ Failed to initialize MinIO:", err);
        }
    }
}

init();
